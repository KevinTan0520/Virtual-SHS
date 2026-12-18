# 上海中学 · 徐汇校区三维漫游

[打开漫游](index.html)　·　[Blender 整校工程](model/Virtual-SHS.blend)　·　[通用 GLB](model/Virtual-SHS.glb)　·　[矢量总平面图](docs/campus-plan.svg)　·　[建筑校核表](docs/buildings.md)

![从南门上空看龙门楼、中兴湖和大礼堂](docs/views/axis.jpg)

双击 **index.html**，用支持 WebGL 2 的浏览器打开。网页已内嵌模型生成程序和场地数据，单独复制这一个文件即可离线漫游。初始视角朝向龙门楼。按 **R** 看完整校区，按 **M** 打开地图，或按 **G** 输入楼名、别名或拼音。

## 首版范围

上海市上海中学徐汇校区，北至百色路、南至上中路。校界使用公开地图中连成一片的校园地块，南侧保留上海小学所在的缺口。校外浅色街坊仅在网页中作为参照。

模型采用米制坐标，覆盖 56 个建筑轮廓、109 个校内交通要素、中兴湖与念慈湖。轮廓数含分翼、附楼和亭子。主楼群按校方影像分栋建模，西区采用 2024 年西楼投入使用后的布局。保留庭院、退台、架空连廊、岸线、桥面和主要运动场地。

这是非官方室外模型。校内微地形、多数楼高和背立面含估算，室内尚未建模。逸夫楼暂按校方开放日照片复原，翻修后的外观待核。[资料来源与取舍](docs/sources.md)列明各处依据。

## 操作

| 操作 | 键盘和鼠标 |
| --- | --- |
| 鸟瞰 | **0** 切入，左键旋转，右键平移，滚轮缩放。单击地标或主要楼体靠近，双击空地定位 |
| 步行、骑行 | **1 / 2** 切换，WASD 移动，鼠标拖动环顾，按住 Shift 加速 |
| 飞行 | **3** 切入，WASD 水平移动，E 或空格上升，Q 下降 |
| 查看建筑外形 | **T** 隐藏或恢复植被。右侧图层菜单可选白模、日光、夕照，或隐藏周边街区 |
| 导览 | **P** 播放或暂停，底部地名和箭头可直接选视角 |
| 显示 | **L** 切换地名，**H** 切换界面，**F** 全屏，**?** 查看帮助 |
| 校园地图 | **M** 打开，点地标或空地，按 Esc 收起。**G** 搜索，方向键选结果，回车直达 |

触屏可单指旋转、双指缩放和平移。进入步行或骑行后，左侧摇杆控制移动，右侧滑动环顾。设备未能启动 WebGL 2 时可使用内置平面图。

## 视角

| 校园全景 | 西楼与田径场 |
| --- | --- |
| [![整校模型](docs/views/overview.jpg)](docs/views/overview.jpg) | [![西楼各翼和运动场](docs/views/west-campus.jpg)](docs/views/west-campus.jpg) |
| 龙门楼 | 隔湖看中兴楼 |
| [![龙门楼步行视角](docs/views/longmen.jpg)](docs/views/longmen.jpg) | [![中兴湖岸](docs/views/lake.jpg)](docs/views/lake.jpg) |

上排为 Blender 渲染，下排为网页实时画面。另见[中轴航拍视角](docs/views/aerial.jpg)、[甄陶楼](docs/views/zhentao.jpg)、[去植被白模](docs/views/massing.jpg)和[校园地图](docs/views/map.jpg)。

## 继续建模

- 在 Blender 中打开 `model/Virtual-SHS.blend`，展开「03 建筑与校门」，可按楼名选择。工程内置 36 台相机。按小键盘句点聚焦选中物体，按小键盘 0 查看活动相机。
- `model/Virtual-SHS.glb` 保留米制位置、中文分组、材质、顶点色与共享树木网格。导入后启用材质预览或顶点色。
- [编辑与重建说明](docs/editing.md)包含单栋楼从 Blender 回写网页、调整场地数据、运行验证和更新整校工程的方法。

参考 [SJTU-Minhang](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang) 的漫游方式与模型交付形式。地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，派生地理数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
