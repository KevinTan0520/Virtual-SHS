# 资料来源与复原范围

## 校界、方向与地面

- **校区范围**　[校方地址](https://www.shs.cn/zskx/zslx.htm)与[国际部交通图](https://www.shsid.org/ABOUT_US/School_Overview/Maps_and_Traffic.htm)确认了百色路 989 号、上中路 400 号两处主要校门。首版取徐汇校区的连续地块，未纳入百色路以北的原校办工厂地块和其他校区。
- **布局与年代**　[学校英文站的平面导示图和中轴航拍](https://eng.shs.cn/School_Overview.htm)用于核对主轴、楼间关系、屋面和林带。[国际部校友日导览图](https://www.shsid.org/info/1661/14751.htm)用于核对名称和分区。不同年份的图中，西区、部分教学楼的用途和轮廓有差别。西楼以建成后的校方航拍为准。
- **底图**　以 [OSM 校界 297060234](https://www.openstreetmap.org/way/297060234) 和相交范围内的要素建立局部坐标。使用的[原始查询](https://api.openstreetmap.org/api/0.6/map?bbox=121.426,31.138,121.436,31.146)会随时间更新。项目保留了筛选后的[底图快照](../data/campus.json)及[道路、铺地与绿地多边形](../data/ground.json)。负编号用于区分关系和路径，见[逐栋校核表](buildings.md)。
- **地形**　地图多边形的面积约 20.37 公顷，仅描述本版底图范围。以校园地坪为局部零点，湖面设在 −0.61 米，沿岸建驳岸，九曲桥面约为 +0.37 米。林地采用局部缓坡，西区架空平台按影像估为 +4.16 米。校内缺少可核实的精细高程点，以上为造型参数。地面标高不可用作施工或排水依据。
- **植被**　[校方校园介绍](https://www.shsid.org/ABOUT_US/School_Overview/Campus.htm)与[校园实景](https://kfr.shs.cn/xyhj/xysj.htm)可见中轴香樟、成排水杉、樱花及湖边垂柳。模型按林地边界和道路退距布置树群，个体位置、品种和花期属近似。低画质使用相同树心和简化树冠。

## 建筑与场地

| 对象 | 可核对的依据 | 当前模型 |
| --- | --- | --- |
| 龙门楼、先棉堂 | [文保建筑介绍](https://www.meet-in-shanghai.net/cn/district-level-cultural-relics-protection-unit/shanghai-middle-school-longmen-building-xianmian-hall-657589/)、[龙门楼正面照片](https://www.shs.cn/info/1571/25911.htm)、[校方场馆照片](https://kfr.shs.cn/xyhj/cgss.htm) | 两楼三层，龙门楼南向主立面用四柱三孔、阶梯女儿墙和竖排题字。先棉堂入口朝西，有浅山花和前凸门廊。窗宽、柱高和檐线按影像定比例 |
| 中兴楼、中兴湖 | [国际部中兴楼介绍](https://cn.shsid.org/info/1661/56371.htm)、[湖岸正面影像](https://cn.shsid.org/info/1661/65551.htm)、[OSM 中兴楼轮廓](https://www.openstreetmap.org/relation/16439649) | 采用 2021 年重建后的四层体量，临湖侧按三层立面处理并保留内院 |
| 九曲桥、中兴亭 | [校方石栏近景](https://kfr.shs.cn/__local/B/4C/4B/644586366CB6318F64CC78C54FC_8E330DFE_316C5.jpg)、[湖岸](https://www.openstreetmap.org/way/368392993)、[折线](https://www.openstreetmap.org/way/1207987638)和[亭基](https://www.openstreetmap.org/way/1207987637) | 取水上的三段折线，西端在岸边踏步接平地，东段对准两根亭柱之间。石栏按照片做成双孔栏板。桥面宽度、栏板分格、支承、踏步和亭顶按影像与通行空间估算 |
| 户外座位 | 西楼平台现场照片、店前布置说明、[校方校园实景](https://kfr.shs.cn/xyhj/xysj.htm) | 西楼平台的木条坐凳贴合花池边缘，罗森门前的座位随伞桌布置。园路沿线缺少可定位的独立座椅资料 |
| 甄陶楼 | [华建集团综合教学楼项目说明](https://www.archina.com/index.php?a=show&g=works&id=5231&m=index)、[校方屋面航拍](https://www.shs.cn/info/1571/94371.htm) | 地上四层，主体高度参考设计值 18.35 米。还原三面内院、面向西侧的竖向构架、红色退台、转角玻璃窗和屋顶花园。出屋面机房高度为估算 |
| 西楼、运动场 | 项目提供的五张现场照片、[校方西楼投用报道](https://www.shs.cn/info/1571/94321.htm)、[跑道上空俯视西楼](https://www.shs.cn/__local/4/4C/19/CE6E150F19EEABC0A456DA435D8_02D744D8_623B9.jpg)、[西楼屋面与平台](https://www.shs.cn/__local/6/FD/9A/B7F9985F4BC0B0EDF33C4663E70_7EB2FCC5_60C84.jpg) | 保留底图 A–E 五翼的位置关系。按跑道两处视角核对 C、D 翼挑廊、B 翼错位转角、连廊下的两组折梯和架空开口。平台近景用于核对黄地坪、玻璃栏板、檐下灯、木条坐凳及花池。悬挑进深、层高与构件尺寸为影像估算 |
| 羽毛球馆与体育连廊 | 项目提供的西区航拍、[校方西区航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg)、[馆体轮廓](https://www.openstreetmap.org/way/1284115123) | 屋面以本轮指定航拍为准，保留整片草坪、灰色铺地、绿化带、白色条状构件、北侧顶棚和玻璃护栏。东立面外梯分两段，中间设休息平台。条状构件按可见轮廓表现，用途未确认。梯级数和进深为估算 |
| 篮球场和网球中心 | 项目提供的篮球场现场照片、[校方西区航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg) | 篮球场保留八片场地，表现绿色篮架、浅灰绿场面、网球中心白色格栅和 A 楼端部挑廊 |
| 本部食堂 | [EtherealBlade 拍摄的食堂正面，CC BY 3.0](https://commons.wikimedia.org/wiki/File:SHSID_Local_and_Teacher%27s_Cafeteria.jpg)、[校方导示图](https://eng.shs.cn/School_Overview.htm)、[食堂轮廓](https://www.openstreetmap.org/way/368388943) | 浅黄墙面、灰色竖框、两层格窗。两侧外梯在中央平台汇合，再沿中轴上到二层。外梯方向参考底图中的 [西梯](https://www.openstreetmap.org/way/1202443091) 与 [东梯](https://www.openstreetmap.org/way/1202443092)。台阶数、平台标高、后部坡顶、楼名和花坛为估算 |
| 体育馆与球场 | [开放日体育馆正面](https://kfr.shs.cn/__local/7/F0/4F/B77A9FB95DE352A030A7ABE894F_E30A5657_3DC11.jpg)、[西区建成后航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg)、[校友日平面图](https://www.shsid.org/info/1661/14751.htm)、[运动场地影像](https://kfr.shs.cn/xxkc/ytmkc.htm) | 深色矩形高馆、弧形低翼、场边显示屏、内凹门厅和两层侧窗。排球场按导示图放在体育馆和室外泳池之间。两片场地的划线、围网、北侧架空通道的跨度、采光顶与楼梯均为近似 |
| 校内罗森 | [罗森官方门店页](https://shanghai.chinalawson.com.cn/store/203815)、[校内便利店轮廓](https://www.openstreetmap.org/way/1028295609)、[国际部劳动周报道](https://www.shsid.org/info/1661/125561.htm)、[校内购物活动照片](https://cn.shsid.org/info/1661/40261.htm) | 店址在上中路 400 号校门东侧。依据现场补充说明，便利店门口正对带蓝色阳伞的桌子。模型按六组伞桌布置，具体数量、间距、店招尺寸与店内陈列为估算 |
| 大礼堂及北侧建筑 | [上海市房管局历史建筑名单](https://fgj.sh.gov.cn/yxlsjz1/20200414/b9946bf8508e4b9689671fcd4146bb86.html)、[校方导览及航拍](https://eng.shs.cn/School_Overview.htm) | 红瓦坡顶、两侧低区和北侧高体量可由航拍辨认。正面开间、舞台高区和相邻建筑高度待核 |
| 办公楼、工程楼、美术中心 | [校园风光](https://www.shs.cn/szfc.htm)、[场馆设施](https://kfr.shs.cn/xyhj/cgss.htm) | 分别表现红砖和浅色壁柱、长条形黄墙红瓦、屋面老虎窗。入口题字用通用字体近似 |
| 念慈楼、逸夫楼 | [校方场馆设施](https://kfr.shs.cn/xyhj/cgss.htm)、[逸夫楼底图](https://www.openstreetmap.org/relation/16439316) | 念慈楼保留圆弧玻璃角塔。逸夫楼按开放日照片复原弧形外墙和天文圆顶，底图标注施工，翻修后的立面和顶部构筑物待核 |
| 校门、附属建筑 | [校庆公告中的南门照片](https://www.shs.cn/info/1571/102371.htm)、[校园位置与交通](https://cn.shsid.org/gywm/xxgk/xywzyjt.htm)、[学校概况](https://eng.shs.cn/School_Overview.htm) | 南门表现波浪形挑檐、石柱与金属格栅。为虚拟通行，门扇设为打开状态。其余校门及小体量建筑比例按底图和可见外观估算 |

## 模型使用范围

当前版本以室外漫游和分栋校对为主。罗森保留可进入的店面，其余楼宇采用外壳建模，内院可从上方观察。大门、桥面和台阶按虚拟通行需要简化。地下空间与精细机电设施未建模。题字、树木、铺装和其他小品是程序生成的表现。页面标志为本项目绘制的龙门楼轮廓。

## 校服角色与自行车

运动服参考项目提供的两张校服照片，保留白色肩片、藏青衣身、蓝白斜纹、立领、拉链和裤侧白条。头部采用通用积木造型，五官仅用点和弧线。网页、模型和项目包均不包含参考照片或由照片提取的人脸贴图。自行车为通勤车示意模型，车架尺寸、传动比和手脚位置按角色比例调整。

## 参考项目与署名

- 阅读了 [SJTU-Minhang 项目说明](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang)、[构建说明](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang/blob/main/BUILD.md)和[网页渲染说明](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang/blob/main/web/RENDERING.md)，借鉴分栋建模、离线漫游、地图选点和多种视角。上海中学场景与网页为独立实现。原项目模型、照片和音频未随本项目分发。
- 地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。[底图](../data/campus.json)和[铺地数据](../data/ground.json)按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。资料图和摄影作品仅用于外观校核，原图权利归各自权利人。
- 网页使用 [Three.js](https://github.com/mrdoob/three.js) 和 [Earcut](https://github.com/mapbox/earcut)，离线文件中保留许可文本。平面布尔运算使用 [polygon-clipping](https://github.com/mfogel/polygon-clipping)。楼名轮廓来自 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc)，随附 [SIL OFL 1.1](NotoSerifSC-OFL.txt)。浏览器界面使用系统字体。
