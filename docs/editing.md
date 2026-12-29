# 编辑与重建

## 文件与坐标

[单文件漫游](../index.html)直接运行。[Blender 工程](../model/Virtual-SHS.blend)和[整校 GLB](../model/Virtual-SHS.glb)都采用米制坐标，建筑带中文名称。网页从几何生成程序构建，与 GLB 共用几何数据。网页额外显示了周边街区、程序纹理、树叶细节和水面倒影。

[步行角色](../model/Student.glb)与[骑手和自行车](../model/Rider.glb)各自保留一组原地循环动画。用 Blender 的 glTF 导入器打开后，可在时间轴播放。整校工程保留静态场景，角色可作为独立对象导入。

- 模型原点在龙门楼附近，对应底图 WGS 84 经度 121.43349、纬度 31.14119。地图使用校园轴线方向，真北偏向图面右侧约 16.85°。
- 网页和 GLB 采用 Y 向上，X 向图右，Z 向图下。Blender 工程采用 Z 向上。网页点 `[x, y, z]` 在 Blender 中为 `[x, -z, y]`。
- 地图数组 `p` 只存平面坐标 `[x, z]`，`holes` 为内院轮廓。模型中各层的零点相同。[建筑校核表](buildings.md)可按名称查找底图编号及位置。

## 网页渲染

仅调整实时画面时运行 `npm run web` 即可更新根目录的 `index.html`。用 `npm test` 校验几何、分级和采样配置，`npm run preview` 检查桌面与触屏漫游。高画质可用 `?quality=high` 指定，轻量模式用 `?quality=low`。

- [渲染器](../src/renderer.js)按画布尺寸和设备像素比确定分辨率。高画质最多约 410 万像素，支持 2560 × 1440。[后处理](../src/ambient.js)优先选用支持 4 倍多重采样的半浮点颜色缓冲，硬件不支持时改用 8 位 sRGB。环境遮蔽和高光压缩在末端合成。
- [植被](../src/vegetation.js)按树木包围球的投影直径分级。树冠在 36、68、250 像素附近切换细节，进退阈值相差约 20%。[远树](../src/low-detail.js)保留各树种的外形。全校阴影仍使用原始实体，[人物与自行车](../src/actor-shadow.js)单独投影。修改超过 36 米的建筑时需检查[日光与夕照的投影边界](../src/campus-detail.js)。
- [玻璃和金属](../src/environment.js)按附近楼顶与树冠高度估计反射。隐藏植被时同步切换树影。[湖面](../src/lake-renderer.js)使用平面倒影，按岸顶、视锥和投影面积估计可见范围，并限制反射绘制区域。倒影不需要逐帧读取 GPU 像素。
- [跑道](../src/sports.js)弯道与直道共用尺寸。高画质以像素覆盖率计算分道线，轻量模式和导出模型保留实体线条。

## 修改单栋建筑

**只制作效果图**时直接在 Blender 中编辑即可。建议先另存副本。展开「03 建筑与校门」，在大纲按名称找到楼体。模型以 `Campus` 顶点色着色。展开「08 观察视角」，选择任一相机后按 Ctrl + 小键盘 0 设为当前相机。植被对象共享网格，单独改动一株前可先将它的网格转为单用户数据。

**让网页同步外观改动**时，保留原楼体的对象名、位置与自定义属性 `id`。在编辑模式中修改屋面、门廊或立面。新增零件可在对象模式下选中，最后选原楼体为活动对象，用 Ctrl + J 合并。导出时会求值修改器并转换坐标。示例使用另存的 `model/My-SHS.blend`，在工程根目录执行。

```powershell
blender --background --disable-autoexec model/My-SHS.blend --python-exit-code 1 --python tools/export_buildings.py -- 龙门楼 先棉堂
npm run build
```

导出程序将指定对象的网格写入 [data/edits.json](../data/edits.json)，保留其他楼的已有改动。重建时该文件优先于对应建筑的程序几何。可用 [建筑校核表](buildings.md)查看哪些建筑启用了回写。要恢复某栋的程序版本，从 JSON 中去掉其编号对应的条目。空对象 `{}` 表示全部使用程序生成版本。

回写支持顶点色、已分配材质的基础显示色与窗玻璃等既有类别。贴图、程序节点网络和独立动画不在转换范围内。它保留原来的平面图和通行边界。移动整栋楼、扩建占地或改变院落时，还需同步修改相应底图多边形、专用外形和碰撞范围。

## 从源代码构建

开发环境使用 Node.js 22.12 或更新版本。下列命令从项目根目录运行。首次安装依赖需要访问 npm。只打开网页或模型时无需这些依赖。

```powershell
npm ci
npm run build
npm test
npm run preview
```

| 命令 | 产物或检查 |
| --- | --- |
| `npm run build` | 依次更新铺地数据、离线 HTML、整校 GLB、两个动画 GLB、矢量总图和建筑校核表。保留已有 Blender 文件 |
| `npm run web` | 使用当前数据快速重建网页 |
| `npm run model` | 只更新三个 GLB |
| `npm test` | 检查坐标、面积、相机、地标、门窗遮挡、楼梯通行、骑行动力学与肢体接触。验证 glTF 规范并读回三个 GLB，试播角色动画 |
| `npm run preview` | 无界面启动本机 Chrome，检查离线打开、地标、全屏与鼠标锁定、设置保存、设备尺寸、权限受限时的拖动操作和网络请求 |
| `npm run screenshots` | 运行同样的浏览器检查，并把预览图写入 `docs/views/` |

使用其他 Chromium 浏览器时可先在 PowerShell 中设置 `$env:SHS_BROWSER` 为浏览器可执行文件的完整路径。网页已内嵌运行资源，部署到静态服务器时也只需放置 `index.html`。

### 重建 Blender 工程

当前整校工程用 Blender 4.3.2 生成并重新打开校验。以下第一条命令会覆盖 `model/Virtual-SHS.blend`，请先保存手工修改的副本。命令中的 `blender` 可换成 Blender 可执行文件的完整路径。后两条命令分别用于重新打开校验和渲染七张静帧。

```powershell
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python tools/blender.py
blender --background --disable-autoexec model/Virtual-SHS.blend --python-exit-code 1 --python tools/verify_blend.py
blender --background --disable-autoexec model/Virtual-SHS.blend --python-exit-code 1 --python tools/render.py
```

`tools/blender.py` 只读取本项目 GLB 写入器定义的缓冲布局。普通第三方模型可使用 Blender 自带的 glTF 导入器。

确认网页、模型和预览图都已更新后，可运行 `python tools/bundle.py` 生成 `Virtual-SHS.zip`。脚本会逐个比对压缩包与源文件，跳过依赖目录和临时参考资料。

## 维护地形与场地

| 位置 | 编辑内容 |
| --- | --- |
| [data/campus.json](../data/campus.json) | 校界、建筑、道路、湖面、场地与周边街坊的平面快照 |
| [道路及入口](../tools/roads.mjs)、[共同尺寸](../src/paving.js) | 按底图要素编号合并路线、调整路宽、连接门前广场。与建筑共用门柱、转角、花坛和台阶的定位参数 |
| [地面裁切](../tools/plan.mjs)、[路径与接缝](../tools/paving-geometry.mjs) | 主路、广场、步道和停车区分开裁切。只在草坪边界生成缘石。用 `npm run build` 同步[地面数据](../data/ground.json)、网页、GLB、[总图](../tools/site-plan.mjs)和[补拍方位图](../tools/residence-plan.mjs) |
| [道路验证](../tools/roads.test.mjs) | 用 `node --test tools/roads.test.mjs` 检查覆盖、连通、建筑穿插、三角面、标线、灯位、绿篱和出入口通行 |
| [src/terrain.js](../src/terrain.js) | 地形、湖岸、亭顶、花坛和地面高度 |
| [src/lake-bridge.js](../src/lake-bridge.js) | 九曲桥和中兴亭。桥面边线、石栏和碰撞面共用折点，西岸步道接入整校铺地，岸边木栏在桥头和亭边收口 |
| [src/longmen.js](../src/longmen.js) | 龙门楼窗列、北门、侧门和通行范围。[门廊与女儿墙](../src/longmen-front.js)、[立体题字](../src/longmen-sign.js)、[门窗与踏步](../src/longmen-detail.js)、[屋面](../src/longmen-roof.js)按部位分开维护 |
| [src/zhentao.js](../src/zhentao.js) | 甄陶楼南面、西面及退台轮廓。[入口与转角](../src/zhentao-entry.js)、[内院和侧门](../src/zhentao-court.js)、[屋顶花园](../src/zhentao-roof.js)共用[开间和楼层标高](../src/zhentao-detail.js) |
| [src/office.js](../src/office.js)、[src/engineering.js](../src/engineering.js) | 办公楼西门、成对窄窗、门楼和金属窗花，工程楼门檐、错层窄窗和设备。两栋均用[带小山墙的坡顶](../src/tiled-roof.js) |
| [src/zhongxing.js](../src/zhongxing.js)、[src/zhongxing-entry.js](../src/zhongxing-entry.js) | 中兴楼临湖立面、内院露台及四层后楼。北入口挑檐的四个孔与外梯上方的缺口分别建模，楼梯和坡道直接生成通行面 |
| [src/xianmian.js](../src/xianmian.js)、[src/school-front.js](../src/school-front.js) | 先棉堂的西面窗列、北端错层窗及屋顶高窗。浅山花、窗间题字和门楣纹样与中兴楼共用构件，门廊尺寸和窗序各自设定 |
| [src/nianci.js](../src/nianci.js) | 念慈楼的玻璃角塔、弧形阅览室、内退门厅和坡道。改动弧面时要同步检查内外半径和坡道端点 |
| [src/exterior.js](../src/exterior.js)、[src/architecture.js](../src/architecture.js) | 六栋建筑采用的深窗洞、玻璃门、立体题字、踏步和平台。调整后可运行 [tools/east.test.mjs](../tools/east.test.mjs) 校核可见玻璃、挑檐开孔、楼梯净空及 21 条往返路线 |
| [src/heritage.js](../src/heritage.js)、[src/auditorium-front.js](../src/auditorium-front.js) | 大礼堂坡屋面、舞台和南门。弧形矮墙、折线几何纹和木门在南门局部坐标中建模 |
| [src/culture.js](../src/culture.js)、[src/music.js](../src/music.js)、[src/art.js](../src/art.js) | 影视媒体中心东侧砖牌，音乐戏剧中心门廊和音符标识，美术中心木门与屋面。前两处共用石窗套、菱形饰板和壁柱 |
| [src/modern.js](../src/modern.js)、[西门与圆顶](../src/yifu-front.js)、[立面构件](../src/yifu-skin.js) | 入口局部正 X 指向南，正 Z 指向西。四柱位置、三级踏步和南侧坡道用[立面与场地平面](../src/yifu-plan.js)定位。圆顶、楼梯间和门楣后的三个高窗分开建模 |
| [东南弧窗](../src/yifu-curve.js)、[平面采样](../src/yifu-plan.js) | 东南转角沿弧长划分五个开间。修改开间时同步调整首层退距、柱子碰撞、花池、外侧步道和窗格。天井保留原底图内环 |
| [学生宿舍](../src/dormitories.js)、[门窗与外廊](../src/dorm-detail.js)、[斜屋面](../src/dorm-roof.js) | 每栋以底图边序指定外廊、窗墙、共墙和门位。1A、2 号楼先合并共线点。1A、1B 和 1D 的外角由相邻檐口共同确定斜脊。坡面与顶板共用退距，外廊后墙另向内退。修改底图顶点后需复核这些边号 |
| [门廊与格栅](../src/dorm-porch.js)、[湖边阳台](../src/lake-balconies.js)、[红砖附楼](../src/brick-annex.js) | 1D 与 3 号楼分别设定雨篷截面、踏步和门旁设施。湖畔东栋用弧线围合栏墙与上檐。附楼的东面折角、双门和共用平台共用局部坐标 |
| [住宅与低楼](../src/residences.js)、[院路与绿篱](../src/residential-site.js) | 楼体、镜头和地图共用逸夫楼与附楼的修正轮廓，面积统计沿用底图。运行[外观与通行测试](../tools/residences.test.mjs)检查门窗遮挡、坡道、双门平台和楼间小路 |
| [实拍方位](../src/site-views.js) | 依[方位图](residence-angles.svg)编排。用 `?view=survey-1` 到 `?view=survey-9` 定位。常规地点见 GLB 的 `extras.views`，九个补拍机位在 `extras.siteViews`。Blender 里按「方位」搜索相机，方位 8 建议使用 9∶16 画幅，其他为 16∶9 |
| [src/west.js](../src/west.js)、[src/west-gallery.js](../src/west-gallery.js) | 西楼 A–E 翼、悬挑端部、屋顶花园、折梯剖面与玻璃连廊 |
| [src/west-plan.js](../src/west-plan.js)、[src/west-terrace.js](../src/west-terrace.js) | 平台边线、下沉开口、五处外梯与柱网。三维场景、地图、通行测试共用平台与楼梯坐标。体育连廊的栏杆开口由两端的梯宽和梯顶位置决定 |
| [src/west-sports.js](../src/west-sports.js)、[src/west-detail.js](../src/west-detail.js) | 羽毛球馆及屋顶草坪、网球中心拱顶、栏板、格窗和种植池。屋面以 `west-plan.js` 中的 `roofOutline`、`roofLawn`、`roofCanopy` 和 `roofPlanting` 为准 |
| [src/glazing.js](../src/glazing.js)、[src/materials.js](../src/materials.js) | 连廊幕墙和玻璃栏板。透明度沿栏板局部高度变化，在网页版、GLB 和 Blender 中分别渲染 |
| [src/gym.js](../src/gym.js)、[src/gym-court.js](../src/gym-court.js)、[src/gym-front.js](../src/gym-front.js) | 主馆高窗与屋面、北侧方孔弧墙、南门及显示屏。弧墙上的距离从东端起沿外墙量取，孔洞、入口、踏步和通行边界共用同一条圆弧 |
| [src/sports-link.js](../src/sports-link.js)、[src/tennis-front.js](../src/tennis-front.js) | 连廊梁柱、灯、玻璃栏板和采光顶，网球中心双层格栅与球场侧窗列。连廊两道外梯继续使用西区楼梯参数 |
| [src/natatorium.js](../src/natatorium.js)、[src/primary.js](../src/primary.js) | 泳馆圆角楼梯塔、临湖侧窗带，小学楼高低墙顶、楼梯间和侧墙竖条。棕榈和门前绿篱由植被图层控制 |
| [src/dining.js](../src/dining.js)、[src/lawson.js](../src/lawson.js) | 本部食堂梯段、平台和一层门厅，校内罗森灯箱、打开的玻璃移门和伞桌。桌椅与地图标记共用坐标 |
| [src/buildings.js](../src/buildings.js) | 楼体编号与生成函数、附属建筑、实体和坡道的通行范围 |
| [src/gates.js](../src/gates.js)、[南门](../src/south-gate.js)、[北门](../src/north-gate.js) | 两座主门采用临街局部坐标，正 Z 轴指向校外。[门扇](../src/gate-iron.js)的铰链位置与打开角度同时决定碰撞范围。[门柱、格栅和花坛](../src/gate-detail.js)为两门共用构件 |
| [src/sports.js](../src/sports.js)、[五人制足球场](../src/futsal.js) | `eastField` 记录东区球场的轴线、两处中点和单场尺寸。三维模型、[网页地图](../src/map.js)和[矢量总图](../tools/site-plan.mjs)共用场线。围网西侧开口与隔网端部之间要保留通道 |
| [src/plants.js](../src/plants.js)、[src/site-details.js](../src/site-details.js) | 树列、灌木、湖岸木栏、路灯和喷泉 |
| [src/places.js](../src/places.js) | 名称、搜索别名、定位点、观察位置和步行落脚点 |
| [src/navigation.js](../src/navigation.js)、[src/controls.js](../src/controls.js) | 地面与台阶、镜头切换、防穿墙、全屏锁定与本地偏好。鸟瞰平移在低俯角下逐渐转到相机平面。[手势处理](../src/app.js)按帧读取双指中点与间距。运行 `npm run preview` 检查从地标起手的平移、单指切换、旋转和捏合 |
| [src/movement.js](../src/movement.js) | 步行动量、转向、阻力、制动、车轮及脚踏相位 |
| [src/character.js](../src/character.js)、[tools/actors.mjs](../tools/actors.mjs) | 角色与自行车的程序几何、四肢逆向运动学和导出动画 |

普通构建使用随附快照。若有更新的 OSM XML，可用 Python 3 的标准库脚本另存一份候选数据。先与旧版比对新增、改名或拆分的建筑编号，再更新专用模型和定位点。

```powershell
python -X utf8 tools/extract.py xuhui.osm candidate.json
```

原始数据查询与估算条件见[资料说明](sources.md)。[楼名轮廓文件](../data/inscriptions.json)已包含所用字形。新增题字时，可在安装了 Noto Serif SC SemiBold 的 Windows 环境更新 [tools/inscriptions.ps1](../tools/inscriptions.ps1) 的字表并在 PowerShell 7 运行。场馆牌匾的字形在生成时经过 [轮廓校正](../tools/clean-inscriptions.mjs)，修复自交笔画在三角剖分后填实的问题。

## 步行和骑行的碰撞检查

用[门厅第三人称视角](../index.html?view=zhongxing-hall&mode=walk&third=1)核对脚下高度。中兴楼北入口的坡道、石板平台和 L 形踏步共用边界。模型标高为 0.549 米。站在接缝上时，两只鞋底应与石板齐平。

- 在 `model.floors` 里登记实际可站立的顶面。实体台阶按最上层踏面取高，只有允许从下方经过的楼板和梯段才设置 `overhead: true`。架空面和地面分别接受落点检查。
- [通行判断](../src/navigation.js)先确定落脚高度，再检查头顶净空、墙体、栏杆和树干。上下单步高差均不超过 0.32 米。用 `model.fixture` 登记既有地块上的柱脚、器材和护栏时，原有绿化范围保持不变。
- 运行 `node --test tools/collisions.test.mjs` 检查门厅接缝、实际鞋底与石板高度、斜走、内院楼梯、场地边界、树木开关和各个定位点。改动建筑网格后，再运行 `npm run build`、`npm test` 和 `npm run preview`，复核网页与模型。

## 场馆校核

在项目根目录运行 `node --test tools/venues.test.mjs`，或用 `npm test` 执行全套测试。修改几何后先运行 `npm run build`，使导出对比读取当前 GLB。专项测试逐格检查体育馆方孔和高窗，校核十一处的独立机位、建筑范围、门廊遮挡、通行面与导出位置缓冲。若楼宇有 Blender 手动回写，测试针对回写后的实际几何。

## 指定打开视角

在文件地址或网页地址后加查询参数即可直达。

- `?view=campus` 打开全校视角。
- `?view=south` 和 `?view=north` 分别从上中路和百色路看校门。加上 `&mode=fly` 可近看门扇圆章或北门校名墙与人行入口。调整北门弧度时，[北门](../src/north-gate.js)的半径同时控制压顶、字面朝向、花坛和通行边界。改动岗亭后须检查小门前后至附楼之间的净宽。
- `?view=field` 俯看总务楼和两片五人制足球场。`?view=field&mode=walk` 从南场西侧出发。运行 `node --test tools/gates.test.mjs` 可检查两处校门的净空、机位、球门尺寸、划线和场间通行。
- `?view=longmen&mode=walk` 从龙门楼正前方开始步行。
- `?view=west&style=clay&trees=0&labels=0` 查看西楼去植被白模。
- `?view=west-deck&mode=walk` 从架空平台上方出发。将地点换为 `west`、`track` 或 `courts` 可分别查看临跑道立面、南弯道和篮球场。
- `?view=badminton` 查看羽毛球馆屋顶。用 `?view=sports-link` 查看东侧外梯，加上 `&mode=fly` 俯看体育馆端部栏杆，或用 `&mode=walk` 从连廊上出发。
- `?view=bridge` 俯看九曲桥和中兴亭。加上 `&mode=walk` 从桥西端向东看。
- [六栋建筑对照](east-buildings.md)列出各栋的专项视角。例如 `?view=zhentao&mode=fly` 在甄陶楼内院看北翼楼名，`?view=office&mode=fly` 面向办公楼西门，`?view=zhongxing&mode=fly` 从草坪侧看入口挑檐。
- `?view=longmen&mode=bike&third=1` 打开第三人称骑行，停止时拖动鼠标可绕着车看。
- `?view=lawson&mode=walk&third=0` 打开第一人称店前视角。`?view=lawson` 从上方看店门和蓝色阳伞桌。
- [场馆对照表](venues.md)列出了十一处的步行与飞行链接。可用 `?view=gym&mode=fly` 观察北侧弧墙，`?view=media&mode=walk` 查看砖牌，`?view=natatorium&mode=fly` 隔湖看泳馆。

其他参数包括 `quality=low`、`quality=high`、`style=dusk`、`city=0` 和 `ui=0`。视角编号取自 [src/places.js](../src/places.js)。
