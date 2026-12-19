# 编辑与重建

## 文件与坐标

[单文件漫游](../index.html)直接运行。[Blender 工程](../model/Virtual-SHS.blend)和[整校 GLB](../model/Virtual-SHS.glb)都采用米制坐标，建筑带中文名称。网页从几何生成程序构建，与 GLB 共用几何数据。网页额外显示了周边街区、程序纹理、树叶细节和水面倒影。

[步行角色](../model/Student.glb)与[骑手和自行车](../model/Rider.glb)各自保留一组原地循环动画。用 Blender 的 glTF 导入器打开后，可在时间轴播放。整校工程保留静态场景，角色可作为独立对象导入。

- 模型原点在龙门楼附近，对应底图 WGS 84 经度 121.43349、纬度 31.14119。地图使用校园轴线方向，真北偏向图面右侧约 16.85°。
- 网页和 GLB 采用 Y 向上，X 向图右，Z 向图下。Blender 工程采用 Z 向上。网页点 `[x, y, z]` 在 Blender 中为 `[x, -z, y]`。
- 地图数组 `p` 只存平面坐标 `[x, z]`，`holes` 为内院轮廓。模型中各层的零点相同。[建筑校核表](buildings.md)可按名称查找底图编号及位置。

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
| `npm test` | 检查坐标、面积、相机、地标、楼梯通行、骑行动力学与肢体接触。验证 glTF 规范并读回三个 GLB，试播角色动画 |
| `npm run preview` | 无界面启动本机 Chrome，检查离线打开、地标、全屏与鼠标锁定、设置保存、设备尺寸、权限受限时的拖动操作和网络请求 |
| `npm run screenshots` | 运行同样的浏览器检查，并把预览图写入 `docs/views/` |

使用其他 Chromium 浏览器时可先在 PowerShell 中设置 `$env:SHS_BROWSER` 为浏览器可执行文件的完整路径。网页已内嵌运行资源，部署到静态服务器时也只需放置 `index.html`。

### 重建 Blender 工程

已用 Blender 4.5.7 LTS 验证。以下第一条命令会覆盖 `model/Virtual-SHS.blend`，请先保存手工修改的副本。命令中的 `blender` 可换成 Blender 可执行文件的完整路径。后两条命令分别用于重新打开校验和渲染七张静帧。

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
| [tools/plan.mjs](../tools/plan.mjs) | 路宽、补绘小径、广场和多边形裁切。地面更新后运行完整构建 |
| [src/terrain.js](../src/terrain.js) | 地形、湖岸、亭顶、花坛和地面高度 |
| [src/lake-bridge.js](../src/lake-bridge.js) | 九曲桥和中兴亭。桥面边线、石栏和碰撞面共用折点，西岸步道单独铺地，岸边木栏在桥头和亭边收口 |
| [src/heritage.js](../src/heritage.js) | 龙门楼、先棉堂、中兴楼、大礼堂、办公楼、工程楼 |
| [src/modern.js](../src/modern.js) | 甄陶楼、逸夫楼、念慈楼 |
| [src/west.js](../src/west.js)、[src/west-gallery.js](../src/west-gallery.js) | 西楼 A–E 翼、悬挑端部、屋顶花园、折梯剖面与玻璃连廊 |
| [src/west-plan.js](../src/west-plan.js)、[src/west-terrace.js](../src/west-terrace.js) | 平台边线、下沉开口、五处外梯与柱网。三维场景、地图、通行测试共用平台与楼梯坐标。体育连廊的栏杆开口由两端的梯宽和梯顶位置决定 |
| [src/west-sports.js](../src/west-sports.js)、[src/west-detail.js](../src/west-detail.js) | 羽毛球馆及屋顶草坪、网球中心、小学楼、栏板、格窗和种植池。屋面以 `west-plan.js` 中的 `roofOutline`、`roofLawn`、`roofCanopy` 和 `roofPlanting` 为准 |
| [src/glazing.js](../src/glazing.js)、[src/materials.js](../src/materials.js) | 连廊幕墙和玻璃栏板。透明度沿栏板局部高度变化，在网页版、GLB 和 Blender 中分别渲染 |
| [src/dining.js](../src/dining.js)、[src/gym.js](../src/gym.js)、[src/lawson.js](../src/lawson.js) | 本部食堂、体育馆与北侧连廊、校内罗森及门前伞桌。楼梯平台与扶墙共用梯段端点。伞桌模型、碰撞范围和地图标记共用一组位置 |
| [src/buildings.js](../src/buildings.js) | 楼体编号与生成函数、附属建筑、实体和坡道的通行范围 |
| [src/sports.js](../src/sports.js)、[src/gates.js](../src/gates.js) | 场地和入口造型 |
| [src/plants.js](../src/plants.js)、[src/site-details.js](../src/site-details.js) | 树列、灌木、湖岸木栏、路灯和喷泉 |
| [src/places.js](../src/places.js) | 名称、搜索别名、定位点、观察位置和步行落脚点 |
| [src/navigation.js](../src/navigation.js)、[src/controls.js](../src/controls.js) | 地面与台阶、镜头切换、防穿墙、全屏锁定与本地偏好 |
| [src/movement.js](../src/movement.js) | 步行动量、转向、阻力、制动、车轮及脚踏相位 |
| [src/character.js](../src/character.js)、[tools/actors.mjs](../tools/actors.mjs) | 角色与自行车的程序几何、四肢逆向运动学和导出动画 |

普通构建使用随附快照。若有更新的 OSM XML，可用 Python 3 的标准库脚本另存一份候选数据。先与旧版比对新增、改名或拆分的建筑编号，再更新专用模型和定位点。

```powershell
python -X utf8 tools/extract.py xuhui.osm candidate.json
```

原始数据查询与估算条件见[资料说明](sources.md)。[楼名轮廓文件](../data/inscriptions.json)已包含所用字形。新增题字时，可在安装了 Noto Serif SC SemiBold 的 Windows 环境更新 [tools/inscriptions.ps1](../tools/inscriptions.ps1) 的字表并运行脚本。

## 指定打开视角

在文件地址或网页地址后加查询参数即可直达。

- `?view=campus` 打开全校视角。
- `?view=longmen&mode=walk` 从龙门楼正前方开始步行。
- `?view=west&style=clay&trees=0&labels=0` 查看西楼去植被白模。
- `?view=west-deck&mode=walk` 从架空平台上方出发。将地点换为 `west`、`track` 或 `courts` 可分别查看临跑道立面、南弯道和篮球场。
- `?view=badminton` 查看羽毛球馆屋顶。用 `?view=sports-link` 查看东侧外梯，加上 `&mode=fly` 俯看体育馆端部栏杆，或用 `&mode=walk` 从连廊上出发。
- `?view=bridge` 俯看九曲桥和中兴亭。加上 `&mode=walk` 从桥西端向东看。
- `?view=longmen&mode=bike&third=1` 打开第三人称骑行，停止时拖动鼠标可绕着车看。
- `?view=lawson&mode=walk&third=0` 打开第一人称店前视角。`?view=lawson` 从上方看店门和蓝色阳伞桌。其他地点可用 `dining`、`gym` 和 `volleyball`。

其他参数包括 `quality=low`、`quality=high`、`style=dusk`、`city=0` 和 `ui=0`。视角编号取自 [src/places.js](../src/places.js)。
