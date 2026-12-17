export type MapLayer = {
  title: string;
  text: string;
};

export const MAP_LAYERS: MapLayer[] = [
  {
    title: 'Регионы',
    text: 'Крупные области мира, их границы и особенности.',
  },
  {
    title: 'Города и поселения',
    text: 'Населённые пункты, где начинаются и продолжаются истории.',
  },
  {
    title: 'Локации для сессий',
    text: 'Места, привязанные к сюжетам и событиям игр.',
  },
];
