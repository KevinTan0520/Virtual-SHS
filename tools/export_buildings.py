"""Export selected building meshes from a copy of Virtual-SHS.blend.
Example: blender -b my-copy.blend --python tools/export_buildings.py -- 龙门楼 先棉堂
Only exports meshes. Keep map footprints and primary object IDs when editing.
"""
from pathlib import Path
import argparse
import base64
import json
import sys
import bpy
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
TYPES={'窗玻璃':1,'金属':15,'水面':7,'植被':8,'渐变玻璃栏板':16,'通透玻璃幕墙':17}


def data(items,dtype):
    return base64.b64encode(np.ascontiguousarray(items,dtype=dtype).tobytes()).decode('ascii')


def collect(seq,key,n,dtype):
    a=np.empty((len(seq),n),dtype=dtype)
    seq.foreach_get(key,a.ravel())
    return a


def encode(obj,graph):
    evaluated=obj.evaluated_get(graph)
    mesh=evaluated.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
    try:
        if mesh is None or not mesh.polygons:
            raise ValueError('No mesh found on '+obj.name)
        mesh.calc_loop_triangles()
        # Bake Blender's Z-up world transform and convert it to the web viewer's Y-up frame.
        to_view=np.array([[1,0,0],[0,0,1],[0,-1,0]],dtype='f4')
        world=np.asarray(evaluated.matrix_world,dtype='f4')
        basis=to_view @ world[:3,:3]
        offset=to_view @ world[:3,3]
        pos=collect(mesh.vertices,'co',3,'f4') @ basis.T+offset
        ids=collect(mesh.loops,'vertex_index',1,'i4').ravel()
        n=collect(mesh.corner_normals,'vector',3,'f4') @ np.linalg.inv(basis)
        lengths=np.linalg.norm(n,axis=1)
        n[lengths<1e-8]=[0,1,0]
        n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-8)
        tint=np.ones((len(ids),3),dtype='f4')
        kind=np.zeros(len(ids),dtype='u1')
        attr=mesh.color_attributes.get('Campus')
        if attr and attr.domain in {'POINT','CORNER'}:
            col=collect(attr.data,'color',4,'f4')[:,:3]
            tint[:]=col[ids] if attr.domain=='POINT' else col
        # Existing materials read the Campus color layer. New materials use their diffuse swatch.
        palette=[]
        for mat in mesh.materials:
            name=mat.name.split('.')[0] if mat else ''
            use_attribute=bool(mat and mat.use_nodes and
                any(node.type=='VERTEX_COLOR' and node.layer_name=='Campus' for node in mat.node_tree.nodes))
            rgb=None if use_attribute or mat is None else tuple(mat.diffuse_color[:3])
            palette.append((TYPES.get(name,0),rgb))
        for poly in mesh.polygons:
            if poly.material_index>=len(palette):
                continue
            k,rgb=palette[poly.material_index]
            ids_slice=slice(poly.loop_start,poly.loop_start+poly.loop_total)
            kind[ids_slice]=k
            if rgb is not None:
                tint[ids_slice]=rgb
        indices=collect(mesh.loop_triangles,'loops',3,'i4')
        if np.linalg.det(basis)<0:
            indices=indices[:,::-1]
        return dict(version=1,name=obj.name,position=data(pos[ids],'<f4'),
                    normal=data(n,'<f4'),color=data(np.clip(tint,0,1),'<f4'),
                    kind=data(kind,'u1'),index=data(indices,'<u4'))
    finally:
        evaluated.to_mesh_clear()


def main():
    parser=argparse.ArgumentParser(description='Export selected buildings from Virtual-SHS.blend')
    parser.add_argument('objects',nargs='+',help='Exact Blender object name(s)')
    parser.add_argument('--output',type=Path,default=ROOT/'data'/'edits.json')
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    group=bpy.data.collections['03 建筑与校门']
    destination=args.output
    edits=json.loads(destination.read_text(encoding='utf8')) if destination.exists() else {}
    deps=bpy.context.evaluated_depsgraph_get()
    for name in args.objects:
        obj=group.objects.get(name)
        if not obj or obj.type!='MESH' or 'id' not in obj:
            raise KeyError('Expected a named project mesh with an id in 03 建筑与校门: '+name)
        item=encode(obj,deps)
        edits[str(obj['id'])]=item
        print('Exported',name,obj['id'])
    temporary=destination.with_suffix('.json.tmp')
    temporary.write_text(json.dumps(edits,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
    temporary.replace(destination)


if __name__=='__main__':
    main()
