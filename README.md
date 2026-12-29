# 上海中学 · 徐汇校区三维漫游

[打开漫游](index.html)　·　[更新记录](CHANGELOG.md)　·　[个人仓库](https://github.com/KevinTan0520/Virtual-SHS)　·　[Blender 整校工程](model/Virtual-SHS.blend)　·　[通用 GLB](model/Virtual-SHS.glb)　·　[矢量总平面图](docs/campus-plan.svg)　·　[建筑校核表](docs/buildings.md)　·　[非商业使用许可](LICENSE)

![从南门上空看龙门楼、中兴湖和大礼堂](docs/views/axis.jpg)

双击 **index.html**，用支持 WebGL 2 的浏览器打开。网页已内嵌模型生成程序和场地数据，单独复制这一个文件即可离线漫游。初始视角朝向龙门楼。按 **R** 看完整校区，按 **M** 打开地图，或按 **G** 输入楼名、别名或拼音。

## 中兴楼门厅步行

[从门厅开始第三人称步行](index.html?view=zhongxing-hall&mode=walk&third=1)　·　[查看脚下高度修复对照](docs/views/zhongxing-collision.jpg)

按 **G** 搜索「中兴楼门厅」，按 **1** 进入步行模式，按 **V** 切换人称。从初始方向同时按住 **W** 和 **D**，可以穿过石板平台，走上玻璃栏杆旁的台阶。搜索「中兴楼」仍从湖对岸看主立面。

## 校园道路与宿舍转角

[道路前后对照](docs/views/roads-comparison.jpg)　·　[宿舍转角前后对照](docs/views/dorm-corner-comparison.jpg)　·　[查看整校路网](docs/campus-plan.svg)

从[上中路 100 号门](index.html?view=westgate&mode=walk)沿围墙走到跑道西侧，或从[音乐戏剧中心](index.html?view=music)向北看林间路。主路、步道、停车区和门前广场共用铺地边界，草坪一侧设单排缘石。按 **T** 可以隐藏树木，按 **M** 查看平面图。

[宿舍内院](index.html?view=survey-4)尽头的 1A 和 1B 转角采用连续窗墙，红瓦坡面在楼角接合。首层保留高窗和外廊格栅。上层开间按相邻立面推算。

## 逸夫楼与宿舍区

[九个实拍方位与逐栋说明](docs/residences.md)　·　[上版和新版对照](docs/views/residences-preview.jpg)　·　[方位图](docs/residence-angles.svg)

| [方位 1 · 逸夫楼西门](index.html?view=survey-1) | [方位 4 · 宿舍内院](index.html?view=survey-4) |
| --- | --- |
| [![西门四柱、深色楼名和右侧坡道](docs/views/yifu-walk.jpg)](docs/views/yifu-comparison.jpg) | [![院内格栅、上层短护栏与尽头窗列](docs/views/dorms-walk.jpg)](docs/views/dorm-court-comparison.jpg) |

按 **G** 搜索「方位」，选中一处后点底部左右箭头依次查看九个位置。也可以直接搜「方位 6」看 1D 的折面雨篷，或搜「方位 9」看红砖附楼。从[逸夫楼西门](index.html?view=yifu&mode=walk)沿正面台阶或右侧坡道走到柱廊下，按 **3** 看[天文圆顶](index.html?view=yifu&mode=fly)。按 **T** 可切换植被。

## 南北校门与东区球场

| [南门 · 上中路 400 号](index.html?view=south) | [北门 · 百色路 989 号](index.html?view=north) | [东区球场 · 总务楼西侧](index.html?view=field) |
| --- | --- | --- |
| [![南门的波浪形挑檐与两侧竖牌](docs/views/quality-south.jpg)](docs/views/quality-south.jpg) | [![北门的折角顶盖与双行校名墙](docs/views/quality-north.jpg)](docs/views/quality-north.jpg) | [![总务楼前的两片五人制足球场](docs/views/quality-field.jpg)](docs/views/quality-field.jpg) |

按 **G** 搜索「南门」「北门」或「五人制足球场」。按 **1** 可从街侧穿过校门，按 **3** 近看[南门的铁艺圆章](index.html?view=south&mode=fly)或[北门的弧形校名墙](index.html?view=north&mode=fly)。从百色路面向北门，[人行小门](docs/views/quality-north-wall.jpg)位于 989 号门牌与左侧岗亭之间。东区两片五人制足球场沿南北排列，从[场内](index.html?view=field&mode=walk)沿西侧边线走，可绕过隔网前往另一片。

## 高画质漫游

桌面浏览器通常使用高画质。若主要通过触屏操作，或浏览器报告的逻辑核心数不超过 4，或设备内存不超过 4 GB，网页默认使用轻量模式。也可直接打开[高画质](index.html?quality=high)或[轻量模式](index.html?quality=low)，两种模式均可离线运行。

| [九曲桥夕照](index.html?quality=high&view=bridge&mode=walk&style=dusk) | [中轴骑行](index.html?quality=high&view=axis&mode=bike&third=1) |
| --- | --- |
| [![夕照下的中兴亭与树影](docs/views/quality-dusk.jpg)](docs/views/quality-dusk.jpg) | [![斑马线上的骑手和车轮投影](docs/views/quality-rider.jpg)](docs/views/quality-rider.jpg) |

从[龙门楼前](index.html?quality=high&view=longmen&mode=walk)看树冠、绿篱和砖路。到[念慈楼](index.html?quality=high&view=nianci&mode=walk)转动视角，观察弧形玻璃上的天空和树影。沿[九曲桥](index.html?quality=high&view=bridge&mode=walk&style=dusk)步行可看夕照下的水面波纹和桥亭倒影。切换到[第三人称骑行](index.html?quality=high&view=axis&mode=bike&third=1)，车轮与骑手的影子随动作变化。

## 体育馆与十处建筑外观对照

[十一处速览](docs/views/venues-preview.jpg)　·　[分栋对照与漫游入口](docs/venues.md)　·　[体量与屋面](docs/views/venues-massing.jpg)

[![体育馆同机位对照，左侧为改动前，右侧为改动后](docs/views/gym-preview.jpg)](docs/venues.md)

按 **G** 搜索「体育馆」。按 **1** 从跑道旁看大屏柱架和南门厅，按 **3** 观察北侧弧墙的三排方孔，按 **0** 看主馆和低翼。体育馆西侧的两排高窗可从田径场北弯道看见。

大礼堂、影视媒体中心、音乐戏剧中心和美术中心各有独立入口视角。门牌上的「影视传媒中心」也可直接搜索。其余对照包括本部食堂、校内罗森、网球中心、游泳馆与乒乓馆、体育连廊和小学楼。

## 六栋建筑外观对照

[查看分栋组图](docs/east-buildings.md)　·　[入口与立面](docs/views/east-comparison.jpg)　·　[体量与屋面](docs/views/east-massing.jpg)

[![六栋建筑的同机位模型对比，每组左图为优化前，右图为优化后](docs/views/east-preview.jpg)](docs/east-buildings.md)

按 **G** 搜索甄陶楼、办公楼、中兴楼、念慈楼、先棉堂或工程楼。选定后，按 **1** 到门前步行，按 **3** 查看内院、侧门或挑檐，按 **0** 从上方看整栋。按 **T** 可隐藏树木观察完整窗列。

## 从地面出发

电脑上按 **F** 从鸟瞰进入全屏步行，直接移动鼠标环顾。按 **2** 骑车，按 **V** 切换第一、第三人称。停车后转动视角可以绕车观察。**Tab** 释放鼠标，点击场景继续。**O** 或右上角齿轮打开操作设置。

| [校服角色 · 步行动画 GLB](model/Student.glb) | [自行车与骑手 · 骑行动画 GLB](model/Rider.glb) |
| --- | --- |
| [![蓝白运动服积木角色](docs/views/student.jpg)](docs/views/student.jpg) | [![第三人称骑行](docs/views/rider.jpg)](docs/views/rider.jpg) |

按 **G** 搜索下列地点。步行时可沿本部食堂两侧楼梯上到[中间平台](docs/views/stairs.jpg)，转向二楼，或从楼梯下方走到一层门前。体育馆北面的架空通道通往篮球场。南门东侧是校内罗森，沿蓝色阳伞桌之间的过道直走即可进店。

| [本部食堂](index.html?view=dining&mode=walk) | [体育馆](index.html?view=gym&mode=walk) |
| --- | --- |
| [![食堂外楼梯](docs/views/dining.jpg)](docs/views/dining.jpg) | [![体育馆南侧门厅](docs/views/gym.jpg)](docs/views/gym.jpg) |
| [校内罗森 · 步行](index.html?view=lawson&mode=walk) | [校内罗森 · 鸟瞰](index.html?view=lawson) |
| [![便利店入口](docs/views/lawson.jpg)](docs/views/lawson.jpg) | [![罗森门前的蓝色阳伞桌](docs/views/umbrellas.jpg)](docs/views/umbrellas.jpg) |

## 校区范围

上海市上海中学徐汇校区，北至百色路、南至上中路。校界使用公开地图中连成一片的校园地块，南侧保留上海小学所在的缺口。校外浅色街坊仅在网页中作为参照。

模型采用米制坐标，覆盖 56 个建筑轮廓、109 个校内交通要素、中兴湖与念慈湖。轮廓数含分翼、附楼和亭子。主楼群按校方影像分栋建模，西区采用 2024 年西楼投入使用后的布局。保留庭院、退台、架空连廊、岸线、桥面和主要运动场地。

这是非官方模型，以室外漫游为主。校内微地形、多数楼高和背立面含估算。罗森室内陈列和门前伞桌的数量、间距为示意，其他楼宇主要表现外观。逸夫楼西门、北面和东南弧窗按修缮后的现场照片建模。湖畔两栋宿舍的现用编号待核。[资料来源与取舍](docs/sources.md)列明各处依据。

## 西区步行路线

按 **G** 搜索「西楼平台」可直接到达二层黄色平台。从地面出发时，沿田径场北弯道走到羽毛球馆西侧的室外楼梯，上楼后绕过花池，沿馆外侧向北走，再沿 A 楼往东下至篮球场。可以在架空层下穿，也可以在平台上方通过。玻璃连廊和羽毛球馆屋顶草坪供外观查看。

| [操场看西楼](index.html?view=west&mode=walk) | [西楼平台](index.html?view=west-deck&mode=walk) |
| --- | --- |
| [![折梯与玻璃连廊](docs/views/west-field.jpg)](docs/views/west-field.jpg) | [![黄色平台、连廊与花池](docs/views/west-garden.jpg)](docs/views/west-garden.jpg) |
| [篮球场看 A 楼和网球中心](index.html?view=courts&mode=walk) | [羽毛球馆与屋顶草坪](index.html?view=badminton) |
| [![篮球场](docs/views/west-courts.jpg)](docs/views/west-courts.jpg) | [![羽毛球馆的草坪和北侧顶棚](docs/views/west-roof.jpg)](docs/views/west-roof.jpg) |
| [羽毛球馆东侧外梯](index.html?view=sports-link) | [体育连廊靠体育馆一端](index.html?view=sports-link&mode=fly) |
| [![两段外梯与休息平台](docs/views/west-stairs.jpg)](docs/views/west-stairs.jpg) | [![连廊端部玻璃栏杆](docs/views/west-end.jpg)](docs/views/west-end.jpg) |

按 **G** 搜索「体育连廊」。鸟瞰对准羽毛球馆东侧外梯，步行从[连廊平台](docs/views/west-link.jpg)出发，飞行从篮球场上方看体育馆端部。北梯通往篮球场，南梯通往跑道。

另见[田径场南弯道](docs/views/track-south.jpg)、[连廊转角](docs/views/west-deck.jpg)及 Blender 渲染的[平台近景](docs/views/west-terrace.jpg)和[羽毛球馆屋面](docs/views/west-lawn.jpg)。

## 中兴湖九曲桥

按 **G** 搜索「九曲桥」或「中兴亭」。步行视角从西岸桥头出发，沿石栏向前，到第一个弯向右转，再向左转穿过中兴亭。可以向东走出亭子，也可以向北接上湖边小径。另见[桥亭的 Blender 渲染](docs/views/bridge-stone.jpg)。

| [九曲桥与中兴亭](index.html?view=bridge) | [从西岸过桥](index.html?view=bridge&mode=walk) |
| --- | --- |
| [![九曲桥全貌](docs/views/lake-bridge.jpg)](docs/views/lake-bridge.jpg) | [![桥面与镂空石栏](docs/views/bridge-walk.jpg)](docs/views/bridge-walk.jpg) |

## 操作

| 操作 | 键盘和鼠标 |
| --- | --- |
| 鸟瞰 | **0** 切入，左键旋转，右键平移，滚轮缩放。单击地标或主要楼体靠近，双击空地定位 |
| 步行 | **1** 切入，WASD 移动，Shift 跑步，窗口模式按住鼠标拖动环顾 |
| 骑行 | **2** 切入，W 踩踏，松开滑行，A / D 转车把，S 减速，空格急刹，Shift 加速。行进中环顾后视角逐渐回正 |
| 人称 | **V** 切换。窗口默认第一人称步行、第三人称骑行。全屏优先用第一人称，近墙处跟随镜头会缩短距离 |
| 操作设置 | **O** 打开，灵敏度可调至 25%–250%，水平和垂直视角可分别反转。可关闭步行起伏和骑行镜头倾斜。浏览器允许本地存储时自动记住设置 |
| 飞行 | **3** 切入，WASD 水平移动，E 或空格上升，Q 下降 |
| 查看建筑外形 | **T** 隐藏或恢复植被。右侧图层菜单可选白模、日光、夕照，或隐藏周边街区 |
| 导览 | **P** 播放或暂停，底部地名和箭头可直接选视角 |
| 显示 | **L** 切换地名，**H** 切换界面，**F** 全屏，**?** 查看帮助 |
| 校园地图 | **M** 打开，点地标或空地，按 Esc 收起。**G** 搜索，方向键选结果，回车直达 |

**触屏鸟瞰**时，单指拖动旋转，双指同向拖动平移，双指捏合或张开缩放。点右侧[「平移」按钮](docs/views/touch-pan.jpg)后，单指即可平移，再点一次恢复旋转。手指从地名标签上开始拖动也可平移，轻点标签可直达。

步行或骑行时左侧摇杆控制移动，右侧滑动环顾。骑行时前推加速，后拉刹车。点人像或眼睛图标切换人称。浏览器限制鼠标锁定时仍可拖动环顾。设备未能启动 WebGL 2 时可使用内置平面图。

## 视角

| 校园全景 | 西楼与田径场 |
| --- | --- |
| [![整校模型](docs/views/overview.jpg)](docs/views/overview.jpg) | [![西楼各翼和运动场](docs/views/west-campus.jpg)](docs/views/west-campus.jpg) |
| 龙门楼 | 隔湖看中兴楼 |
| [![龙门楼步行视角](docs/views/longmen.jpg)](docs/views/longmen.jpg) | [![中兴湖岸](docs/views/lake.jpg)](docs/views/lake.jpg) |

上排为 Blender 渲染，下排为网页实时画面。另见[第一人称骑行](docs/views/handlebars.jpg)、[中轴航拍视角](docs/views/aerial.jpg)、[甄陶楼](docs/views/zhentao.jpg)、[去植被白模](docs/views/massing.jpg)和[校园地图](docs/views/map.jpg)。

## 继续建模

- 在 Blender 中打开 `model/Virtual-SHS.blend`，展开「03 建筑与校门」可按楼名选择，桥亭在「04 桥亭与设施」中。工程内置 55 台相机，包含 44 个地点、2 个总览视角及 9 个实拍方位。按小键盘句点聚焦选中物体，按小键盘 0 查看活动相机。
- 角色和自行车为独立 GLB，导入 Blender 后可单独编辑四肢、车轮、车把、曲柄和脚踏。播放时间轴查看原地循环动作。网页按输入和实际移动距离实时计算动作。
- `model/Virtual-SHS.glb` 保留米制位置、中文分组、材质、顶点色与共享树木网格。导入后启用材质预览或顶点色。
- [编辑与重建说明](docs/editing.md)包含单栋楼从 Blender 回写网页、调整场地数据、运行验证和更新整校工程的方法。

## 版权与使用许可

本项目的原创代码、模型、图像、视频和文档按 [Virtual-SHS 非商业使用许可](LICENSE) 提供。个人和组织均可免费用于非商业用途，包括修改、分发和公开展示。**商业使用须事先取得作者的书面授权。**

公开展示时，请在网页帮助、视频简介、图片说明等容易找到的位置注明作者和出处。可直接使用以下署名。

> Virtual-SHS © 2026 KevinTan0520 · <https://github.com/KevinTan0520/Virtual-SHS>

分发时请保留版权声明和原项目网址，并附上许可全文或链接。发布修改版时请简要说明改动。离线网页可按 **?** 打开「漫游指南」查看许可全文。

参考 [SJTU-Minhang](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang) 的漫游方式与模型交付形式。地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，派生地理数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。第三方代码、字体和图标沿用各自的许可，详见[资料来源与署名](docs/sources.md)。
