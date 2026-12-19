"""Optional high-resolution stills from the Blender project. No other assets needed."""
import bpy
from pathlib import Path

out=Path(__file__).resolve().parents[1]/'docs'/'views'
out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=96
scene.render.threads_mode='FIXED'
scene.render.threads=6
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.034
for title,stem,width,samples in [
    ('全校总览','overview',2560,18),
    ('校园中轴','aerial',2240,20),
    ('西楼','west-campus',1760,16),
    ('西楼平台','west-terrace',1760,28),
    ('九曲桥','bridge-stone',1760,28),
    ('羽毛球馆','west-lawn',1760,20),
    ('甄陶楼','zhentao',1760,16)
]:
    camera=next(o for o in scene.objects if o.type=='CAMERA' and o.name.endswith('· '+title))
    scene.camera=camera
    scene.render.resolution_x=width
    scene.render.resolution_y=round(width*5/8)
    scene.cycles.samples=samples
    scene.render.filepath=str(out/(stem+'.jpg'))
    bpy.ops.render.render(write_still=True)
