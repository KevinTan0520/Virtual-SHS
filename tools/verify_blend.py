"""Run in a fresh Blender process against model/Virtual-SHS.blend."""
from pathlib import Path
import sys
import bpy

scene=bpy.context.scene
assert scene.name=='上海中学 · 徐汇校区'
assert len(bpy.data.cameras)==41
assert scene.camera.name.endswith('全校总览')
assert len(scene.collection.children)==9
assert scene.unit_settings.scale_length==1
assert any(c.name.endswith('· 西楼平台') for c in scene.objects if c.type=='CAMERA')
assert any(c.name.endswith('· 九曲桥') for c in scene.objects if c.type=='CAMERA')
assert any(c.name.endswith('· 体育连廊') for c in scene.objects if c.type=='CAMERA')
assert 12 < scene.objects['羽毛球馆'].dimensions.z < 13
assert not any('长椅' in o.name for o in scene.objects)
assert 23 < scene.objects['九曲桥与中兴亭'].dimensions.x < 27
for name in ('西楼玻璃连廊与折梯','西楼架空平台与花池','羽毛球馆','体育连廊','网球中心'):
    obj=scene.objects[name]
    assert len(obj.data.polygons)>1000,name
for name in ('通透玻璃幕墙','渐变玻璃栏板'):
    material=bpy.data.materials[name]
    assert material.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].is_linked
for obj in scene.objects:
    if obj.type=='MESH' and not obj.name.startswith('展示台'):
        assert obj.data.color_attributes.get('Campus') is not None,obj.name
for name in ('龙门楼','甄陶楼','中兴楼','西楼A','西楼B','西楼C','西楼D','西楼E','大礼堂','逸夫楼','体育馆','本部食堂','校内罗森'):
    b=scene.objects[name]
    assert min(b.dimensions)>(3 if name=='校内罗森' else 6), name
    assert b.type=='MESH' and len(b.data.polygons)>200
    print(name,tuple(round(x,2) for x in b.dimensions))
assert all(im.packed_file or not im.filepath for im in bpy.data.images)
print('Verified',len(scene.objects),'objects',len(bpy.data.cameras),'cameras')
if '--render-check' in sys.argv:
    scene.render.resolution_percentage=75
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.threads_mode='FIXED'
    scene.render.threads=6
    output=Path(__file__).resolve().parents[1]/'.work'/'check-blend.png'
    output.parent.mkdir(exist_ok=True,parents=True)
    scene.render.filepath=str(output)
    bpy.ops.render.render(write_still=True)
