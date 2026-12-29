"""Run in a fresh Blender process against model/Virtual-SHS.blend."""
from pathlib import Path
from math import cos, sin
import sys
import bpy
from mathutils import Vector

scene=bpy.context.scene
assert scene.name=='上海中学 · 徐汇校区'
assert len(bpy.data.cameras)==55
for index in range(1,10):
    assert any(camera.name.startswith(f'方位 {index} · ') for camera in bpy.data.cameras)
assert any(c.name.endswith('· 影视媒体中心') for c in scene.objects if c.type=='CAMERA')
assert scene.camera.name.endswith('全校总览')
assert len(scene.collection.children)==9
assert scene.unit_settings.scale_length==1
assert any(c.name.endswith('· 西楼平台') for c in scene.objects if c.type=='CAMERA')
assert any(c.name.endswith('· 九曲桥') for c in scene.objects if c.type=='CAMERA')
assert any(c.name.endswith('· 体育连廊') for c in scene.objects if c.type=='CAMERA')
for name in ('逸夫楼','学生宿舍','学生宿舍 3 号楼','湖畔宿舍','教师公寓楼','外教宿舍'):
    assert any(c.name.endswith('· '+name) for c in scene.objects if c.type=='CAMERA'), name
for name, identifier in (
    ('逸夫楼',-16439316), ('学生宿舍 1A',1202230009), ('学生宿舍 1B',1202230008),
    ('学生宿舍 1C',1202230007), ('学生宿舍 1D',1202230010),
    ('学生宿舍楼2',960668927), ('学生宿舍楼3',960668928),
    ('外教宿舍楼4',377203968), ('外教宿舍楼5',377203969),
    ('宿舍区活动室',1206310583), ('宿舍区附楼',1202284679),
    ('教师公寓楼',377203970), ('外教宿舍',1284115121),
):
    obj=scene.objects[name]
    assert str(obj['id'])==str(identifier) and obj.type=='MESH',name
    assert {'窗玻璃','金属','墙体与地面'}<={m.name for m in obj.data.materials},name
    assert len(obj.data.polygons)>1200,name
    if name=='逸夫楼':
        assert 22 < obj.dimensions.z < 24
    elif name=='宿舍区附楼':
        assert 5.6 < obj.dimensions.z < 6.6
    elif name=='宿舍区活动室':
        assert 3 < obj.dimensions.z < 5
    else:
        assert 16 < obj.dimensions.z < 22,name
    print('Housing / laboratory',name,len(obj.data.polygons),'faces')
assert 12 < scene.objects['羽毛球馆'].dimensions.z < 13
assert not any('长椅' in o.name for o in scene.objects)
assert 23 < scene.objects['九曲桥与中兴亭'].dimensions.x < 27
for name, identifier in (('南门', 'south'), ('北门', 'north'), ('东区球场 · 两片五人制足球场', 'eastpitch')):
    obj = scene.objects[name]
    assert obj.type == 'MESH' and obj['id'] == identifier, name
    assert '金属' in {mat.name for mat in obj.data.materials}, name
    if identifier == 'eastpitch':
        assert 21 < obj.dimensions.x < 25 and 65 < obj.dimensions.y < 67, name
    else:
        assert '窗玻璃' in {mat.name for mat in obj.data.materials}, name
    print(name, tuple(round(x, 2) for x in obj.dimensions))
for name in ('西楼玻璃连廊与折梯','西楼架空平台与花池','羽毛球馆','体育连廊','网球中心'):
    obj=scene.objects[name]
    assert len(obj.data.polygons)>1000,name
for name in ('通透玻璃幕墙','渐变玻璃栏板'):
    material=bpy.data.materials[name]
    assert material.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].is_linked
for name,identifier in (
    ('甄陶楼',960668935),('办公楼',368388940),('中兴楼',-16439649),
    ('念慈楼',368379409),('先棉堂',368378799),('工程楼',960668931),
):
    obj=scene.objects[name]
    assert str(obj['id'])==str(identifier),name
    assert min(obj.dimensions)>8 and len(obj.data.polygons)>2000,name
    labels={mat.name for mat in obj.data.materials}
    assert {'窗玻璃','金属','墙体与地面'}<=labels,name
    if name in ('甄陶楼','中兴楼'):
        assert {'渐变玻璃栏板','通透玻璃幕墙'}<=labels,name
    print('Exterior',name,len(obj.data.vertices),'vertices',len(obj.data.polygons),'faces')
for name,identifier in (
    ('体育馆',368388947),('大礼堂',960668929),('影视媒体中心',1019979774),
    ('音乐戏剧中心',960668930),('美术中心',960668933),('本部食堂',368388943),
    ('校内罗森',1028295609),('网球中心',368388944),('游泳馆与乒乓馆',368388942),
    ('体育连廊',1284115122),('小学楼',377203973),
):
    obj=scene.objects[name]
    assert str(obj['id'])==str(identifier) and obj.type=='MESH',name
    assert len(obj.data.polygons)>1500 and max(obj.dimensions)<100,name
    labels={mat.name for mat in obj.data.materials}
    if name in ('本部食堂','校内罗森'):
        assert '通透玻璃幕墙' in labels,name
    if name=='体育连廊':
        assert '渐变玻璃栏板' in labels,name
    print('Venue',name,len(obj.data.vertices),'vertices',len(obj.data.polygons),'faces')
for obj in scene.objects:
    if obj.type=='MESH' and not obj.name.startswith('展示台'):
        assert obj.data.color_attributes.get('Campus') is not None,obj.name
for name in ('龙门楼','甄陶楼','中兴楼','西楼A','西楼B','西楼C','西楼D','西楼E','大礼堂','逸夫楼','体育馆','本部食堂','校内罗森'):
    b=scene.objects[name]
    assert min(b.dimensions)>(3 if name=='校内罗森' else 6), name
    assert b.type=='MESH' and len(b.data.polygons)>200
    print(name,tuple(round(x,2) for x in b.dimensions))
assert all(im.packed_file or not im.filepath for im in bpy.data.images)

# Raycast the two former gaps after the GLB has been rebuilt into editable
# faces. The north landing should be continuous in the saved mesh, too.
lobby = scene.objects['中兴楼']
local = lobby.matrix_world.inverted()
c, s = cos(0.0155), sin(0.0155)
for i in range(21):
    for u, v in ((11.91 + i * 0.185, -30.50125), (24.29975, -29.99 + i * 0.27)):
        x = -93.34 + c * u - s * v
        z = 58.06 + s * u + c * v
        start = local @ Vector((x, -z, 0.84))
        hit, position, _, _ = lobby.ray_cast(start, local.to_3x3() @ Vector((0, 0, -1)))
        assert hit and abs((lobby.matrix_world @ position).z - 0.549) < 0.0001, (u, v)
print('Zhongxing: landing continuous at 42 points')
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
