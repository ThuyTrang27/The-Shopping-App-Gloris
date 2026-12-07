import type { ImageSourcePropType } from 'react-native';

export const localImages: Record<string, ImageSourcePropType> = {
  banhkemdau: require('../assets/banhkemdau.jpg'),
  banhkemdemsao: require('../assets/banhkemdemsao.jpg'),
  banhkemgau: require('../assets/banhkemgau.jpg'),
  banhkemhoacuc: require('../assets/banhkemhoacuc.jpg'),
  banhkemhoadao: require('../assets/banhkemhoadao.jpg'),
  banhkemhoahuongduong: require('../assets/banhkemhoahuongduong.jpg'),
  banhkemnho: require('../assets/banhkemnho.jpg'),
  banhkemtulip: require('../assets/banhkemtulip.jpg'),
};

export const getProductImageSource = (img?: string | null): ImageSourcePropType | null => {
  if (!img) return null;
  const trimmed = img.trim();
  if (localImages[trimmed]) {
    return localImages[trimmed];
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('file:') ||
    trimmed.startsWith('blob:')
  ) {
    return { uri: trimmed };
  }
  return null;
};
