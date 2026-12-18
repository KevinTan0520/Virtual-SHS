"""Run in a fresh Blender process against model/Virtual-SHS.blend."""
from pathlib import Path
import sys
import bpy

scene=bpy.context.scene
assert scene.name=='上海中学 · 徐汇校区'
assert len(bpy.data.cameras)==38
assert scene.camera.name.endswith('全校总览')
assert len(scene.collection.children)==9
assert scene.unit_settings.scale_length==1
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
