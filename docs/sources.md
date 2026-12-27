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
| 龙门楼 | [Dragon 绕楼实拍，第 1 节第 7、8、10–12 项](https://www.meipian.cn/3j2x7fo2)、[校方正面](https://www.shs.cn/info/1571/107561.htm)、[EtherealBlade 题字近照](https://commons.wikimedia.org/wiki/File:Longmen_Building_and_Flag.jpg)、[Wyanhache 南面近照](https://commons.wikimedia.org/wiki/File:Longmen_Building_at_Sunset.jpg)、[校方北面与航拍](https://eng.shs.cn/School_Overview.htm)、[屋顶近景](https://www.shs.cn/info/1571/27631.htm)、[斜俯视预览](https://www.vjshi.com/watch/20838250.html) | 南门四柱三孔、折角踏步、门套和壁灯，顶层中间三窄窗、两旁各一宽窗。阶梯女儿墙上的金字按近照手工拟形。北面有圆框方窗和错层窗，两端按宽窄窗列及侧门建模。东门下部受树木遮挡，装饰参照西门。开间、构件尺寸及屋面设备布局按影像估算 |
| 先棉堂 | [校方西立面](https://www.shsid.org/ABOUT_US/School_Overview/Campus.htm)、[Dragon 的门廊和转角近照](https://www.meipian.cn/3j2x7fo2)、[校庆公告中的北端](https://www.shs.cn/info/1571/102371.htm)、[文保建筑介绍](https://www.meet-in-shanghai.net/cn/district-level-cultural-relics-protection-unit/shanghai-middle-school-longmen-building-xianmian-hall-657589/) | 西门两侧各有五组宽窗，窗下有浅色边框。按近照还原双列窄窗、浅山花、菱形饰带及黑色柱基。北端按照片的实墙、错层窗和小高窗建模，东墙、南端与屋面其余部分估算 |
| 中兴楼、中兴湖 | [国际部门厅与露台实拍](https://cn.shsid.org/info/1661/56371.htm)、[湖岸正面](https://cn.shsid.org/info/1661/65551.htm)、[校园游挑檐仰视](https://www.bilibili.com/video/BV13q4y1x75r/?t=160)、[屋顶航拍](https://www.bilibili.com/video/BV1qa411Q7bo/?t=10)、[OSM 轮廓](https://www.openstreetmap.org/relation/16439649) | 以重建后影像为准。三层临湖面和四层后楼分别建模，北入口挑檐留四个三角透光口，补齐斜柱、角部玻璃、折返梯及分层露台。西面、后排屋面及外梯上端去向按可见结构推算 |
| 九曲桥、中兴亭 | [校方石栏近景](https://kfr.shs.cn/__local/B/4C/4B/644586366CB6318F64CC78C54FC_8E330DFE_316C5.jpg)、[湖岸](https://www.openstreetmap.org/way/368392993)、[折线](https://www.openstreetmap.org/way/1207987638)和[亭基](https://www.openstreetmap.org/way/1207987637) | 取水上的三段折线，西端在岸边踏步接平地，东段对准两根亭柱之间。石栏按照片做成双孔栏板。桥面宽度、栏板分格、支承、踏步和亭顶按影像与通行空间估算 |
| 户外座位 | 西楼平台现场照片、店前布置说明、[校方校园实景](https://kfr.shs.cn/xyhj/xysj.htm) | 西楼平台的木条坐凳贴合花池边缘，罗森门前的座位随伞桌布置。园路沿线缺少可定位的独立座椅资料 |
| 甄陶楼 | [华建集团项目说明及是然建筑摄影](https://www.archina.com/index.php?a=show&g=works&id=5231&m=index)、[校方屋面、内院及转角实拍](https://www.shs.cn/info/1571/94371.htm) | 地上四层，主体按设计值 18.35 米。南入口深挑檐下是内退的玻璃门厅，西侧有通长柱廊和出挑转角窗。内院题字设在北翼，屋顶分设长天窗、木平台和种植池。外侧北墙、东端部分开口和机房进深为估算 |
| 西楼、运动场 | 项目提供的五张现场照片、[校方西楼投用报道](https://www.shs.cn/info/1571/94321.htm)、[跑道上空俯视西楼](https://www.shs.cn/__local/4/4C/19/CE6E150F19EEABC0A456DA435D8_02D744D8_623B9.jpg)、[西楼屋面与平台](https://www.shs.cn/__local/6/FD/9A/B7F9985F4BC0B0EDF33C4663E70_7EB2FCC5_60C84.jpg) | 保留底图 A–E 五翼的位置关系。按跑道两处视角核对 C、D 翼挑廊、B 翼错位转角、连廊下的两组折梯和架空开口。平台近景用于核对黄地坪、玻璃栏板、檐下灯、木条坐凳及花池。悬挑进深、层高与构件尺寸为影像估算 |
| 羽毛球馆与体育连廊 | 项目提供的西区航拍、[校方西区航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg)、[馆体轮廓](https://www.openstreetmap.org/way/1284115123) | 屋面以本轮指定航拍为准，保留整片草坪、灰色铺地、绿化带、白色条状构件、北侧顶棚和玻璃护栏。东立面外梯分两段，中间设休息平台。条状构件按可见轮廓表现，用途未确认。梯级数和进深为估算 |
| 篮球场和网球中心 | 项目提供的篮球场现场照片、[校方西区航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg) | 篮球场保留八片场地，表现绿色篮架、浅灰绿场面、网球中心白色格栅和 A 楼端部挑廊 |
| 本部食堂 | [EtherealBlade 拍摄的食堂正面，CC BY 3.0](https://commons.wikimedia.org/wiki/File:SHSID_Local_and_Teacher%27s_Cafeteria.jpg)、[校方导示图](https://eng.shs.cn/School_Overview.htm)、[食堂轮廓](https://www.openstreetmap.org/way/368388943) | 浅黄墙面、灰色竖框、两层格窗。两侧外梯在中央平台汇合，再沿中轴上到二层。外梯方向参考底图中的 [西梯](https://www.openstreetmap.org/way/1202443091) 与 [东梯](https://www.openstreetmap.org/way/1202443092)。台阶数、平台标高、后部坡顶和花坛为估算 |
| 体育馆与球场 | [开放日体育馆正面](https://kfr.shs.cn/__local/7/F0/4F/B77A9FB95DE352A030A7ABE894F_E30A5657_3DC11.jpg)、[西区建成后航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg)、[校友日平面图](https://www.shsid.org/info/1661/14751.htm)、[运动场地影像](https://kfr.shs.cn/xxkc/ytmkc.htm) | 深色矩形高馆、弧形低翼、场边显示屏、内凹门厅和两层侧窗。排球场按导示图放在体育馆和室外泳池之间。两片场地的划线、围网、北侧架空通道的跨度、采光顶与楼梯均为近似 |
| 校内罗森 | [罗森官方门店页](https://shanghai.chinalawson.com.cn/store/203815)、[校内便利店轮廓](https://www.openstreetmap.org/way/1028295609)、[国际部劳动周报道](https://www.shsid.org/info/1661/125561.htm)、[校内购物活动照片](https://cn.shsid.org/info/1661/40261.htm) | 店址在上中路 400 号校门东侧。依据现场补充说明，便利店门口正对带蓝色阳伞的桌子。模型按六组伞桌布置，具体数量、间距、店招尺寸与店内陈列为估算 |
| 大礼堂及北侧建筑 | [上海市房管局历史建筑名单](https://fgj.sh.gov.cn/yxlsjz1/20200414/b9946bf8508e4b9689671fcd4146bb86.html)、[校方导览及航拍](https://eng.shs.cn/School_Overview.htm) | 红瓦坡顶、两侧低区和北侧高体量可由航拍辨认。门廊局部另见下表。舞台高区和相邻建筑高度待核 |
| 办公楼 | [西端高位画面](https://www.bilibili.com/video/BV1ne411Y7yn/?t=305)、[西门近景](https://www.bilibili.com/video/BV1AzEszBEnR/?t=36)、[校方南立面](https://www.shs.cn/szfc.htm)、[北侧航拍](https://www.shs.cn/xxgk.htm)、[EtherealBlade 拍摄的南门楼，CC BY 3.0](https://commons.wikimedia.org/wiki/File:SHSID_Principal%27s_Office.jpg) | 西门上方五窗，南面按成对窄窗与浅色壁柱排列。尖顶和门楼参照校方照片，花叶与放射状金属窗饰参照较早近照，现状细部及背面屋脊交接待核 |
| 工程楼 | [草坪侧门头与长墙](https://kfr.shs.cn/xyhj/cgss.htm)、[立面和外机](https://www.shs.cn/szfc.htm)、[2025 年深窗框画面](https://www.bilibili.com/video/BV1fDUTB3EQZ/?t=155)、[端墙和屋顶航拍](https://www.vjshi.com/watch/20838250.html) | 草坪侧两处窄窗落在半层高度，门头两边是细长侧窗。按较新影像采用深色窗框、灰色壁柱和多道横檐。东墙、端部收边、外机数量及位置为估算 |
| 念慈楼 | [校方图书馆全景](https://kfr.shs.cn/xyhj/cgss.htm)、[角塔与门厅](https://www.bilibili.com/video/BV1KF411K7gn/?t=67)、[航拍](https://www.vjshi.com/watch/20840752.html)、[湖侧矮门](https://www.bilibili.com/video/BV1fDUTB3EQZ/?t=75)、[EtherealBlade 拍摄的双语题字，CC BY 3.0](https://commons.wikimedia.org/wiki/File:SHSID_Library_and_Media_Center.jpg) | 玻璃角塔按五列九排分格，楼层横带止于塔侧。阅览室用连续转角窗和外凸立柱，南侧门厅内退。弧形半径、屋面交接和临湖长墙含估算 |
| 逸夫楼 | [校庆公告](https://www.shs.cn/info/1571/102371.htm)、[场馆设施](https://kfr.shs.cn/xyhj/cgss.htm)、[逸夫楼底图](https://www.openstreetmap.org/relation/16439316) | 采用 2025 年修缮前可交叉核对的外观，保留天井。西北弧翼由校方平面图和实景补绘 |
| 宿舍区与西区住宅 | [校方校园图](https://www.shs.cn/xxgk.htm)、[宿舍楼外观](https://kfr.shs.cn/xyhj/cgss.htm)、[西区航拍](https://www.shs.cn/info/1571/94321.htm) | 按楼翼和朝向区分外廊、窗墙、斜屋面与平屋面。楼号、用途沿用底图，具体分界见[逐栋对照与补拍清单](residences.md) |
| 上中路 400 号南门 | [校庆公告正面照](https://www.shs.cn/info/1571/102371.htm)、[开放日门扇开启照](https://www.shs.cn/info/1571/30771.htm)、[Dragon 的门扇和圆章近照](https://www.meipian.cn/3j2x7fo2)、[国际部首页短片开头](https://www.shsid.org/) | 从街侧看，左柱为「上海中學國際部」，右柱为「上海市上海中學」。按照片拟合波浪檐、四组横向格栅、石砌窗墙和门扇花纹。两座主门均为开启状态，圆章及牌匾采用矢量字形近似 |
| 百色路 989 号北门 | 现场补充说明、[Dragon 从百色路拍摄的 2021 年街景](https://www.meipian.cn/3j2x7fo2)、[校方返校报道](https://www.shs.cn/info/1571/24091.htm)、[校名墙近照](https://www.isacteach.com/high-school/shanghai-high-school/) | 按现场说明将校名墙做成曲面。面向校园时，人行小门在校名墙与左侧岗亭之间，右侧接实体墙。墙面向校园一侧凹进，模型取圆弧半径 6.4 米。实际弧度、小门宽度、门房背面和围墙转折均为估算 |
| 总务楼西侧东区球场 | 现场补充说明、[场地轮廓](https://www.openstreetmap.org/way/368388951)、[念慈楼附近航拍预览](https://www.vjshi.com/watch/20840752.html)、[英足总收录的五人制场地规则](https://www.thefa.com/football-rules-governance/lawsandrules/laws/futsal/law-1---the-pitch) | 两片五人制足球场沿南北排列。单场按现有围网范围估算为 28 × 18 米，球门内宽 3 米、净高 2 米。场线参照五人制规则，围网高度和西侧开口按小径位置估算 |
| 其余校门与附属建筑 | [校园位置与交通](https://cn.shsid.org/gywm/xxgk/xywzyjt.htm)、[学校概况](https://eng.shs.cn/School_Overview.htm) | 比例按底图和可见外观估算 |

## 逸夫楼与住宿建筑的影像校核

下列编号对应本地影像索引。视频链接指向所用画面附近。网页与导出模型使用程序几何、材质和字形，照片只供比对。另见[同机位模型对照](residences.md)及[补拍方位图](residence-angles.svg)。

| 部位 | 影像依据 | 能确认的细节与估算范围 |
| --- | --- | --- |
| 逸夫楼西门 | EtherealBlade 的 [C035 正面](https://commons.wikimedia.org/wiki/File:YIfu_Building_2.jpg)、[C036 弧翼](https://commons.wikimedia.org/wiki/File:Yifu_Building_3.jpg)（CC BY 3.0），ESPHOBIA 的 [C044 门头侧面](https://commons.wikimedia.org/wiki/File:%E4%B8%8A%E6%B5%B7%E4%B8%AD%E5%AD%A6%E9%80%B8%E5%A4%AB%E6%A5%BC.JPG)、[C045 雨篷下方](https://commons.wikimedia.org/wiki/File:%E4%B8%8A%E6%B5%B7%E4%B8%AD%E5%AD%A6%E9%80%B8%E5%A4%AB%E6%A5%BC%EF%BC%88%E6%AD%A3%E9%97%A8%EF%BC%89.JPG)（CC BY-SA 3.0） | 正面九列三排，中央五格为浅色题字板。侧面两列、檐下格板、玻璃门与短阶可见。进深与字形为近似 |
| 逸夫楼体量 | [S001 校园平面和 S009 湖景](https://www.shs.cn/xxgk.htm)、[D030 总平面](https://wenhui.whb.cn/zhuzhan/xue/20210724/415510.html)、Dragon 的 [S062–063 花园侧](https://www.meipian.cn/3j2x7fo2)、[S064 正面高位](https://www.shs.cn/__local/1/BF/DD/02492E3B32BA6DBF019CAAFE54D_4A12EB32_212BA.jpg) | 两层弧翼、圆形楼梯间、逐级后退的斜面和圆顶有多角度印证。天井与东南折弧按底图，背面窗列、圆顶半径、屋面设备估算 |
| 修缮时间 | [2025 年 9 月校方检查记录](https://www.shs.cn/info/1571/106971.htm)、[S147–148 调研报道](https://www.shs.cn/info/1571/109041.htm)、[F095 候选门厅](https://www.bilibili.com/video/BV1irF5zDEs4/?t=99) | 校方记录确认修缮完成。报道提到逸夫楼及西区实验楼，合影未标具体拍摄地点。视频预览中楼名不清，柱式门廊和屋顶现状待核 |
| 外廊与入口 | [S105 校方宿舍外观](https://kfr.shs.cn/__local/A/A4/C7/25B81978C9EB2B68A107E8BCA10_94AD666B_DEE5F.jpg?e=.jpg)、[S144–145 门扇近景](https://www.shs.cn/info/1571/24091.htm)、[S149 首层内侧](https://www.shs.cn/info/1571/113361.htm)、[F099 上层栏板](https://www.bilibili.com/video/BV1xysje5EjR/?t=102) | 浅色实栏板、短金属护栏、首层格栅、灰墙裙、门窗上亮和白框玻璃门。几处近景可用于构件形制，不能由此认定每个门的位置 |
| 北排、东翼与院内低楼 | [F028–032 校园游](https://www.bilibili.com/video/BV13q4y1x75r/?t=250)、[F030 院路](https://www.bilibili.com/video/BV13q4y1x75r/?t=260)、[F031 外廊](https://www.bilibili.com/video/BV13q4y1x75r/?t=265) | 用活动室和转角定位 1B。圆孔、雨管和窄竖窗可见。1A 连桥、1C 与 2 号楼的门窗分配按总图和同组建筑推断 |
| 1D 与 3 号楼 | [F065 媒体团航拍](https://www.bilibili.com/video/BV1qa411Q7bo/?t=187)、[F082 弧形外廊](https://www.bilibili.com/video/BV11N4y1M7Cd/?t=32)、[F097 入口](https://www.bilibili.com/video/BV1xysje5EjR/?t=32) | 红色坡面开口、屋顶凸起、管线与两段长翼的折转关系。入口按步道落点，近景的翼别、顶层开口数与设备用途待核 |
| 湖边短楼、附楼 | [S009 湖景](https://www.shs.cn/__local/5/F3/49/C59B188A6443C5CFB6282886537_04E0978D_2C8A8.jpg)、[S106 楼牌](https://www.shs.cn/info/1571/107561.htm)、[S135 航拍](https://www.shs.cn/__local/1/AF/DC/78EA9100D628312D7031D4301BD_247A3628_6153D.jpg)、[F027 门墙](https://www.bilibili.com/video/BV13q4y1x75r/?t=240)、[F057 小路](https://www.bilibili.com/video/BV1H24y147H3/?t=10) | 湖边可见侧阳台、斜面顶层和空调。S106 写有“学生宿舍 4 号楼”，缺少能定位到东西两栋的全景。附楼采用砖色仅作推测 |
| 西区住宅 | [S125 西楼全景](https://www.shsid.org/ABOUT_US/School_Overview/Campus.htm)、[S126 俯视西楼](https://cn.shsid.org/info/1661/56381.htm)、[S135 南弯道](https://www.shs.cn/info/1571/94321.htm)、[S139 运动会背景](https://cn.shsid.org/info/1671/57651.htm) | 西楼 A 旁红瓦折面、跑道西南浅黄长楼的窗列和外机。红顶楼与 A 翼的分界、窗数、入口均为推算。校外[龙川北路新宿舍](https://www.shs.cn/info/1571/111531.htm)位于另一地块 |

## 体育馆与十处建筑的影像校核

[同机位对照图版](venues.md)中的改动以本地分类影像为依据。下表的 S、C、D、F 编号对应本地影像索引。视频链接定位到所用画面附近，图版和网页均由三维模型渲染。

| 建筑 | 影像与画面位置 | 采用的细节与估算范围 |
| --- | --- | --- |
| 体育馆南侧 | [S118 门厅与显示屏](https://kfr.shs.cn/xxkc/ytmkc.htm)、[S135 田径场航拍](https://www.shs.cn/info/1571/94321.htm)、[F024 低翼与高墙](https://www.bilibili.com/video/BV13q4y1x75r/?t=210) | 大屏前立柱、门厅左侧四孔墙、凹入玻璃和右侧楼梯塔按照片分开。显示内容参考开放日近照，支架背部、两侧坡道尺寸和东翼完整开间推算 |
| 体育馆北侧与跑道侧 | [S119 弧墙近景](https://kfr.shs.cn/xyhj/xysj.htm)、[F026 下部开口](https://www.bilibili.com/video/BV13q4y1x75r/?t=220)、[F104 球场正面](https://www.bilibili.com/video/BV1rVvPzXE2e/?t=136)、[F107 弧墙斜视](https://www.bilibili.com/video/BV1NA8d6CEPG/?t=75)、[S141 运动会](https://cn.shsid.org/info/1671/64181.htm) | 近照可数出 11 列、3 排开孔。圆弧用底图两端点和东端切向求得。跑道侧两排六开间格窗、赭色竖带和浅墙面参考近年影像，北侧门扇、后廊和梯级为估算 |
| 大礼堂 | [C009 南门近照，EtherealBlade，CC BY 3.0](https://commons.wikimedia.org/wiki/File:SHSID_Auditorium_2.jpg)、[D029 历史建筑拼图](https://wenhui.whb.cn/zhuzhan/xue/20210724/415510.html)、[F109 航拍预览](https://www.vjshi.com/watch/20838250.html) | 林荫道一侧的宽台阶、横向挑檐与红瓦屋面。三组木门、成对三角饰板和交叉纹按 2010 年近照拟形，现存细节有待复核 |
| 影视媒体中心 | [S080 砖牌与侧门](https://www.shs.cn/szfc.htm)、[S081 草坪斜视](https://www.shs.cn/xysh.htm)、[F087 入口视频](https://www.bilibili.com/video/BV11N4y1M7Cd/?t=218)、[D009 设计轴测](https://www.archina.com/index.php?a=show&g=works&id=5231&m=index) | 牌面采用实拍中的“影视传媒中心”。草坪、舞台墙和相邻低翼支持东侧入口的推定，确切墙段、楼层交界和上部退台待核。北门附近旧址保持独立编号 |
| 音乐戏剧中心 | [S082 音符与正门](https://kfr.shs.cn/xxkc/ytmkc.htm)、[F002 门前广场](https://www.bilibili.com/video/BV13q4y1x75r/?t=55)、[F085–086 叠檐和台阶](https://www.bilibili.com/video/BV11N4y1M7Cd/?t=170) | 四开间门廊、两组门、檐下钢格和红色标识。依可见窗列降低广场侧体量，中央高于两翼，后方舞台高区与大礼堂相接。檐高、屋面深度和标识尺寸为估算 |
| 美术中心 | [S075 正面](https://kfr.shs.cn/xyhj/cgss.htm)、[C007 门前近照，EtherealBlade，CC BY 3.0](https://commons.wikimedia.org/wiki/File:SHSID_Art_Center.jpg)、[S074 林间屋面](https://www.shs.cn/info/1571/102371.htm) | 两根方柱、木质平顶与方灯、门旁牌匾、窗栏、红瓦檐口和门上方两扇老虎窗。旧照中的木牌文案只作外观参考，其他老虎窗与端部屋面为估算 |
| 本部食堂 | [F092 二层窗带](https://www.bilibili.com/video/BV1hUvZBBEtT/?t=5)、[F053–054 首层入口](https://www.bilibili.com/video/BV1Ag4y1n721/?t=70)、[F080 楼梯近景](https://www.bilibili.com/video/BV1kHu3zgEWw/?t=60) | 窗扇、支梁、柱脚、门垫和向外打开的门扇。C019 的全幅照片用于核对整体比例，保留原两段外梯的连接方式。门后仅表示进深 |
| 校内罗森 | [F011–012 玻璃门与檐边](https://www.bilibili.com/video/BV13q4y1x75r/?t=120)、[F056 门面斜视](https://www.bilibili.com/video/BV1Ag4y1n721/?t=110) | 校正灯箱厚度、凸字、红色波边、门框与蓝色横条。门扇按开启状态展示，蓝色伞桌保留原项目设定 |
| 网球中心 | [S116 篮球场看格栅](https://kfr.shs.cn/xyhj/cgss.htm)、[F100 场边俯视](https://www.bilibili.com/video/BV1xysje5EjR/?t=230)、[F102 正面窗列](https://www.bilibili.com/video/BV1rVvPzXE2e/?t=125) | 三格白色门头、上方字牌、格栅侧边、金属挑檐和两道横窗。背面和拱顶端部保留原有近似 |
| 游泳馆与乒乓馆 | [S102 隔湖看全貌](https://kfr.shs.cn/xyhj/cgss.htm)、[F022 湖岸背景](https://www.bilibili.com/video/BV13q4y1x75r/?t=195) | 蓝色竖窗嵌在两片圆角墙之间，顶部排列百叶。临湖长墙设窄高窗、下方格窗、壁柱和大段实墙。北面和附楼接头待核 |
| 体育连廊 | [F078 球场与外梯](https://www.bilibili.com/video/BV1n6421f7cm/?t=185)、[F104 跨中开口](https://www.bilibili.com/video/BV1rVvPzXE2e/?t=136)、[F108 体育馆一端](https://www.bilibili.com/video/BV1NA8d6CEPG/?t=228) | 连廊下穿、端部收口、玻璃栏板和檐下照明。保留两侧外梯走向，柱距、夹具、灯具和采光顶分格按现有开间估算 |
| 小学楼 | [S122 与西楼和网球中心同框](https://kfr.shs.cn/xyhj/xysj.htm)、[F079 球场端部](https://www.bilibili.com/video/BV1kHu3zgEWw/?t=30) | 可见的三扇细窗、深色楼梯窗、橙色竖条及高低墙顶。受网球馆遮挡的低层窗和入口位置只作示意 |

## 模型使用范围

当前版本以室外漫游和分栋校对为主。罗森保留可进入的店面，其余楼宇采用外壳建模，内院可从上方观察。大门、桥面和台阶按虚拟通行需要简化。地下空间与精细机电设施未建模。题字、树木、铺装和其他小品是程序生成的表现。页面标志为本项目绘制的龙门楼轮廓。

## 校服角色与自行车

运动服参考项目提供的两张校服照片，保留白色肩片、藏青衣身、蓝白斜纹、立领、拉链和裤侧白条。头部采用通用积木造型，五官仅用点和弧线。网页、模型和项目包均不包含参考照片或由照片提取的人脸贴图。自行车为通勤车示意模型，车架尺寸、传动比和手脚位置按角色比例调整。

## 参考项目与署名

- 阅读了 [SJTU-Minhang 项目说明](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang)、[构建说明](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang/blob/main/BUILD.md)和[网页渲染说明](https://github.com/xiaoxiaowilliamwang/SJTU-Minhang/blob/main/web/RENDERING.md)，借鉴分栋建模、离线漫游、地图选点和多种视角。上海中学场景与网页为独立实现。原项目模型、照片和音频未随本项目分发。
- 地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。[底图](../data/campus.json)和[铺地数据](../data/ground.json)按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。资料图和摄影作品仅用于外观校核，原图权利归各自权利人。
- 网页使用 [Three.js](https://github.com/mrdoob/three.js) 和 [Earcut](https://github.com/mapbox/earcut)，离线文件中保留许可文本。平面布尔运算使用 [polygon-clipping](https://github.com/mfogel/polygon-clipping)。楼名轮廓来自 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc)，随附 [SIL OFL 1.1](NotoSerifSC-OFL.txt)。浏览器界面使用系统字体。
- 顶栏的 GitHub 图标来自 [Octicons](https://github.com/primer/octicons)。在「漫游指南」中可分别查看[项目非商业使用许可](../LICENSE)和第三方许可。
