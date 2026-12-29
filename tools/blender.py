"""Build a stand-alone, editable Blender campus from this project's GLB.

blender --background --factory-startup --python-exit-code 1 --python tools/blender.py
Uses Blender's bundled numpy. Only reads the tightly packed buffers written by glb.mjs.
"""
from pathlib import Path
import json
import math
import struct

import bpy
import numpy as np
from mathutils import Vector, Quaternion

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / 'model'
SOURCE = MODEL / 'Virtual-SHS.glb'
OUTPUT = MODEL / 'Virtual-SHS.blend'


def read_glb():
    buf = SOURCE.read_bytes()
    magic, version, length, json_len, tag = struct.unpack_from('<4sIII4s', buf, 0)
    assert (magic, version, length, tag) == (b'glTF', 2, len(buf), b'JSON')
    doc = json.loads(buf[20:20+json_len])
    binary = memoryview(buf)[28+json_len:]

    def array(i):
        a = doc['accessors'][i]
        view = doc['bufferViews'][a['bufferView']]
        assert 'byteStride' not in view
        offset = view.get('byteOffset', 0) + a.get('byteOffset', 0)
        n = {'VEC3': 3, 'VEC4': 4, 'SCALAR': 1}[a['type']]
        dtype = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[a['componentType']]
        return np.frombuffer(binary, dtype, a['count']*n, offset=offset).reshape((-1, n))
    return doc, array


def z_up(a):
    out = a[:, (0, 2, 1)].copy()
    out[:, 1] *= -1
    return out


def point(a):
    return Vector((a[0], -a[2], a[1]))


def material(spec):
    mat = bpy.data.materials.new(spec['name'])
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    colors = nt.nodes.new('ShaderNodeVertexColor')
    colors.layer_name = 'Campus'
    colors.location = (-360, 230)
    nt.links.new(colors.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = spec['pbrMetallicRoughness']['roughnessFactor']
    bsdf.inputs['Metallic'].default_value = spec['pbrMetallicRoughness']['metallicFactor']
    if spec.get('alphaMode') == 'BLEND':
        alpha=spec['pbrMetallicRoughness']['baseColorFactor'][3]
        tint=nt.nodes.new('ShaderNodeMath')
        tint.operation='MULTIPLY'
        tint.inputs[1].default_value=alpha
        tint.location=(-185,-125)
        nt.links.new(colors.outputs['Alpha'],tint.inputs[0])
        nt.links.new(tint.outputs[0],bsdf.inputs['Alpha'])
        mat.diffuse_color=(.54,.72,.78,alpha)
        mat.surface_render_method='DITHERED'
    return mat


def build_mesh(spec, array, materials, local):
    prims = spec['primitives']
    attr = prims[0]['attributes']
    assert all(p['attributes'] == attr for p in prims)
    pos = z_up(array(attr['POSITION']))
    normals = z_up(array(attr['NORMAL']))
    palette = array(attr['COLOR_0']).astype('f4')/255.
    origin = np.zeros(3, dtype='f4')
    if local:
        origin = (pos.min(axis=0)+pos.max(axis=0))*.5
        origin[2] = pos[:, 2].min()
        pos -= origin

    mesh = bpy.data.meshes.new(spec['name'])
    faces, mids = [], []
    # Reassemble the consecutive triangle pairs of planar facade panels into editable quads.
    for m_index, primitive in enumerate(prims):
        mesh.materials.append(materials[primitive['material']])
        triangles = array(primitive['indices']).reshape((-1, 3)).tolist()
        j = 0
        while j < len(triangles):
            a, b, c = triangles[j]
            if b == a+1 and c == a+2 and j+1 < len(triangles) and triangles[j+1] == [a, c, a+3]:
                faces.append((a, b, c, a+3))
                j += 2
            else:
                faces.append((a, b, c))
                j += 1
            mids.append(m_index)
    mesh.from_pydata(pos.tolist(), [], faces)
    mesh.polygons.foreach_set('material_index', np.asarray(mids, dtype='i4'))
    colors = mesh.color_attributes.new(name='Campus', type='BYTE_COLOR', domain='POINT')
    colors.data.foreach_set('color', palette.ravel())
    mesh.color_attributes.active_color = colors
    mesh.polygons.foreach_set('use_smooth', np.ones(len(faces), dtype=bool))
    mesh.normals_split_custom_set_from_vertices(normals.tolist())
    mesh.update()
    return mesh, Vector(origin)


def new_collection(name, parent):
    group = bpy.data.collections.new(name)
    parent.children.link(group)
    return group


def setup(scene, doc):
    scene.name='上海中学 · 徐汇校区'
    scene.unit_settings.system='METRIC'
    scene.unit_settings.scale_length=1.
    scene.render.engine='CYCLES'
    scene.cycles.samples=24
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=4
    scene.render.resolution_x=1600
    scene.render.resolution_y=1000
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    world=bpy.data.worlds.new('日光')
    world.use_nodes=True
    bg=world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(.69,.82,1,1)
    bg.inputs[1].default_value=.83
    scene.world=world
    cameras=new_collection('08 观察视角', scene.collection)
    lights=new_collection('09 日光与展示台',scene.collection)
    cameras.hide_render=True
    for i,v in enumerate(doc['extras']['views'] + doc['extras'].get('siteViews', [])):
        data=bpy.data.cameras.new(v['name'])
        data.sensor_fit='VERTICAL'
        data.lens=12/math.tan(math.radians(v['fov'])*.5)
        data.sensor_height=24
        data.clip_start=.1
        data.clip_end=3500
        data.display_size=.45
        obj=bpy.data.objects.new(f"{i+1:02d} · {v['name']}",data)
        cameras.objects.link(obj)
        obj.location=point(v['eye'])
        obj.rotation_euler=(point(v['look'])-obj.location).to_track_quat('-Z','Y').to_euler()
        if v['id']=='campus':
            scene.camera=obj
    sun=bpy.data.lights.new('暖阳','SUN')
    sun.energy=3.0
    sun.angle=math.radians(5.5)
    sun.color=(1,.881,.711)
    obj=bpy.data.objects.new('暖阳',sun)
    lights.objects.link(obj)
    obj.location=(-267,-132,212)
    obj.rotation_euler=Vector((.61,.66,-1.09)).to_track_quat('-Z','Y').to_euler()
    mesh=bpy.data.meshes.new('展示台')
    mesh.from_pydata([(-2200,-2000,-2.36),(2200,-2000,-2.36),(2200,2000,-2.36),(-2200,2000,-2.36)],[],[(0,1,2,3)])
    mat=bpy.data.materials.new('米白色底面')
    mat.diffuse_color=(.84,.85,.80,1)
    mat.use_nodes=True
    mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=mat.diffuse_color
    mesh.materials.append(mat)
    obj=bpy.data.objects.new('展示台 · 可隐藏',mesh)
    obj.hide_select=True
    lights.objects.link(obj)
    obj.hide_set(True)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':
                continue
            space=area.spaces.active
            space.clip_start=.12
            space.clip_end=6000
            space.overlay.show_floor=False
            space.overlay.show_axis_x=False
            space.overlay.show_axis_y=False
            space.overlay.show_extras=False
            space.overlay.show_relationship_lines=False
            space.shading.type='SOLID'
            space.shading.color_type='VERTEX'
            space.shading.light='STUDIO'
            space.shading.show_cavity=True
            space.shading.cavity_type='WORLD'
            space.shading.show_shadows=True
            space.shading.background_type='VIEWPORT'
            space.shading.background_color=(.75,.78,.74)
            region=space.region_3d
            region.view_location=Vector((-151,90,0))
            region.view_rotation=Vector((-.27,.87,-.79)).to_track_quat('-Z','Y')
            region.view_distance=735
            region.view_perspective='ORTHO'
    scene['地理数据']='© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright'
    scene['坐标']='龙门楼附近为原点。1 单位 = 1 米。+Z 向上，+Y 朝校区图上方，真北向右偏 16.85°。'
    scene['说明']='非官方外观模型。楼高、微地形与植被含推算。默认使用顶点色预览。'


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    doc,array=read_glb()
    materials=[material(s) for s in doc['materials']]
    cache={}

    def link(index,parent,level=0):
        node=doc['nodes'][index]
        if 'mesh' not in node:
            child=new_collection(node['name'],parent)
            for i in node['children']:
                link(i,child,level+1)
            return
        key=node['mesh']
        if key not in cache:
            cache[key]=build_mesh(doc['meshes'][key],array,materials,'translation' not in node)
        mesh,origin=cache[key]
        obj=bpy.data.objects.new(node['name'],mesh)
        parent.objects.link(obj)
        obj.location=point(node.get('translation',[0,0,0]))+origin
        if 'scale' in node:
            sx,sy,sz=node['scale']
            obj.scale=(sx,sz,sy)
        if 'rotation' in node:
            x,y,z,w=node['rotation']
            obj.rotation_mode='QUATERNION'
            obj.rotation_quaternion=Quaternion((w,x,-z,y))
        for k,v in node.get('extras',{}).items():
            obj[k]=v
    for i in doc['scenes'][0]['nodes']:
        link(i,scene.collection)
    setup(scene,doc)
    text=bpy.data.texts.new('使用说明')
    text.write('上海市上海中学 · 徐汇校区\n\n')
    for k in scene.keys():
        text.write(k+'　'+str(scene[k])+'\n')
    text.write('在右侧大纲中展开 03 建筑与校门，按名称选择楼体。按小键盘句点聚焦所选物体。\n')
    text.write('树木和花坛采用共享网格。单独修改一株时，先复制其网格数据。\n')
    text.write('模型范围和资料来源见项目文档。\n')
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT),compress=True)
    print('Saved',len(bpy.data.objects),'objects,',len(bpy.data.meshes),'mesh data blocks,',len(bpy.data.cameras),'cameras')


if __name__=='__main__':
    main()
