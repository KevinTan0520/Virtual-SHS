// Order follows the field plan, not the order of the attachments.
// Eye points and lenses were estimated from the photographs. The eight
// landscape views and the portrait (#8) have distinct reference aspects.
const shots = [
  ['逸夫楼西门', [74.312, 1.74, 18.467], [93, 7.044, 28.974], 52.2, '四柱门廊、深色楼名和右侧坡道'],
  ['逸夫楼北面', [100.744, 1.822, -2.606], [105.087, 7.169, 18.961], 45.933, '弧形低翼、楼梯间与后方圆顶'],
  ['逸夫楼东南面', [166.39, 1.762, 69.842], [148.055, 4.48, 57.686], 61.32, '五组弧形窗带与首层内退墙'],
  [
    '宿舍内院',
    [-172.16, 1.736, -164.72],
    [-145.959, 4.196, -165.66],
    53.5,
    '外廊格栅、转角窗列和低楼圆形排风口',
  ],
  ['宿舍北排', [-207.572, 1.73, -164.39], [-207.561, 1.996, -171.49], 49, '2 号楼与 1C 之间的砖路和端墙'],
  [
    '宿舍 1D 入口',
    [-182.765, 1.73, -126.03],
    [-175.815, 3.141, -131.227],
    57,
    '折面雨篷、四级踏步和白框玻璃门',
  ],
  ['宿舍 3 号楼入口', [-239.236, 1.73, -98.716], [-227.74, 4.854, -111.13], 55.2, '外廊矮栏与入口旁的分类桶'],
  ['湖畔东栋', [-241.521, 1.736, -68.918], [-225.232, 9.189, -88.26], 84, '弧形阳台、弧檐和斜面嵌窗'],
  ['宿舍区附楼', [-228.89, 1.714, -159.571], [-246.7, 2.348, -165.519], 54, '红砖折角窗、双木门和共用平台'],
];

export const siteViews = shots.map(([name, eye, look, fov, note], i) => {
  const number = i + 1,
    kind = i < 3 ? '教学' : '生活';
  const wide = number !== 8;
  const station = { eye, look, fov, fitAspect: wide ? 1.616 : 0.562 };
  const vertical = wide
    ? { eye, look, fov: Math.min(89, fov * 1.46) }
    : { eye, look, fov, fitAspect: 0.5625 };
  return {
    ...station,
    id: 'survey-' + number,
    name: '方位 ' + number + ' · ' + name,
    kind,
    note,
    aliases: '补拍' + number,
    subject: name.toLowerCase().replaceAll(' ', ''),
    codes: [],
    point: [look[0], look[2], look[1]],
    walk: [eye[0], eye[2]],
    walkLook: look,
    walkFov: wide ? fov + 4 : 65,
    orbitFov: fov,
    fly: station,
    portrait: { ...vertical, walkFov: vertical.fov, fly: vertical },
  };
});
