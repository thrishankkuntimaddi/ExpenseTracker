// The people of Siri Nagar — one look per character, reused in every episode.
window.CAST = {
  rohan:   { skin: '#C98B62', hairStyle: 'messy', hair: '#2A1F1B', wear: 'hoodie', top: '#E39B3A', topDark: '#C97F24', bottom: '#3D5878', strap: '#2E5E8C' },
  rohanT:  { skin: '#C98B62', hairStyle: 'messy', hair: '#2A1F1B', wear: 'tshirt', top: '#E39B3A', bottom: '#3D5878', strap: '#2E5E8C' },
  kid:     { skin: '#C98B62', hairStyle: 'messy', hair: '#2A1F1B', wear: 'tshirt', top: '#F2C230', print: '🚀', bottom: '#3D6FA8', scale: 0.66, strap: '#C2352B' },
  kavya:   { skin: '#C08660', hairStyle: 'long', back: 'braid', braid: true, hair: '#1E1512', shine: true, wear: 'salwar', top: '#2E8B8B', dupatta: '#F2C230', bottom: '#F3EBDD', bindi: '#C2352B', jhumka: true, lashes: true, lips: '#C0475A', eyeScale: 1.1, width: 132, strap: '#7C3A6E' },
  lakshmi: { skin: '#B5774F', hairStyle: 'long', back: 'long', flowers: true, hair: '#231A17', wear: 'saree', top: '#C2352B', border: '#E8B43A', blouse: '#2E6E5E', bindi: '#C2352B', earrings: true, bangles: true, mangal: true, width: 138, strap: '#7C3A6E' , lashes: true, lips: '#B5505A' },
  suresh:  { skin: '#A86C47', hairStyle: 'side', hair: '#231A17', moustache: true, wear: 'shirt', top: '#8DB3D6', pattern: 'check', bottom: '#55565F', belly: 0.5, strap: '#4A3328' },
  raghav:  { skin: '#A8714F', hairStyle: 'bald', hair: '#DAD6CE', brow: '#CFC9BE', moustache: '#ECE8E0', glasses: '#3A2E2A', elder: true, wear: 'kurta', top: '#F3EFE4', bottom: '#F3EFE4', strap: '#5A3B2C' },
  sarojini:{ skin: '#B07A55', hairStyle: 'long', back: 'bun', hair: '#CFCAC2', brow: '#BDB6AA', elder: true, wear: 'saree', top: '#3E7A5C', border: '#E8B43A', blouse: '#7C3A6E', bindi: '#C2352B', glasses: '#7A5A3A', earrings: true, bangles: true, width: 136, strap: '#7C3A6E' , lashes: true },
  arjun:   { skin: '#C58A60', hairStyle: 'side', hair: '#2A1F1B', wear: 'tshirt', top: '#34445F', print: 'PAISA LABS', printColor: '#BFD3FF', lanyard: '#4F46E5', bottom: '#2F3F57', footwear: 'shoe', shoe: '#EDEDED' },
  vikram:  { skin: '#9C6644', hairStyle: 'spiky', hair: '#231A17', beard: '#5B4A40', wear: 'tshirt', top: '#C94C3D', bottom: '#3D5878', footwear: 'shoe', shoe: '#2F2F35' },
  priya:   { skin: '#C68C66', hairStyle: 'long', back: 'pony', hair: '#2A1F1B', glasses: '#2A2220', earrings: true, wear: 'salwar', top: '#7C5CBF', bottom: '#2F3F57', lanyard: '#4F46E5', strap: '#2F2F35' , lashes: true, lips: '#B5505A' },
  sai:     { skin: '#8E5B3E', hairStyle: 'side', hair: '#1E1714', wear: 'tshirt', top: '#2E8B57', print: '★', bottom: '#3D5878', strap: '#2E5E8C' },
  imran:   { skin: '#B98463', hairStyle: 'curly', hair: '#2A1F1B', beard: '#4A3A32', wear: 'tshirt', top: '#F2C230', bottom: '#4A4A55', strap: '#2F2F35' },
  tanvi:   { skin: '#D19A72', hairStyle: 'short', back: 'bob', hair: '#3A2A22', earrings: true, wear: 'tshirt', top: '#E86A92', bottom: '#3D5878', strap: '#E86A92' , lashes: true, lips: '#B5505A' },
  prasad:  { skin: '#9A6747', hairStyle: 'side', hair: '#5A5450', moustache: '#4A4440', glasses: '#2A2220', elder: true, wear: 'blazer', top: '#F2EFE6', coat: '#4B4B58', tie: '#8E3B2E', bottom: '#3E3E48', footwear: 'shoe', shoe: '#2F2F35' },
  meena:   { skin: '#B27650', hairStyle: 'long', back: 'long', hair: '#231A17', wear: 'saree', top: '#2C5DA8', border: '#F2C230', blouse: '#E8B43A', bindi: '#C2352B', glasses: '#7A3A3A', earrings: true, bangles: true, strap: '#5A3B2C' , lashes: true, lips: '#B5505A' },
  ramesh:  { skin: '#94603F', hairStyle: 'side', hair: '#231A17', moustache: true, wear: 'shirt', top: '#EDE5D2', sleeve: 'rolled', belly: 1, towel: '#E57A5A', bottom: '#6E6250', strap: '#4A3328' },
  sharma:  { skin: '#C08A62', hairStyle: 'side', hair: '#3A3330', beard: '#3A3330', glasses: '#2A2220', wear: 'blazer', top: '#DCE7F2', coat: '#2F3F57', bottom: '#2F3F57', footwear: 'shoe', shoe: '#2F2F35' },
  vmother: { skin: '#A8714F', hairStyle: 'long', back: 'bun', hair: '#5A5450', elder: true, wear: 'saree', top: '#8E3B2E', border: '#E8B43A', blouse: '#3E6E9E', bindi: '#C2352B', earrings: true, bangles: true, strap: '#5A3B2C' , lashes: true },
  lineman: { skin: '#94603F', hairStyle: 'side', hair: '#231A17', moustache: true, wear: 'shirt', top: '#B9A77A', bottom: '#7A6A55', strap: '#4A3328' },
  landlord:{ skin: '#A86C47', hairStyle: 'bald', hair: '#5A5450', moustache: true, elder: true, wear: 'kurta', top: '#F2EFE6', bottom: '#F2EFE6', strap: '#4A3328' },
};
// voice id per character (see tools/video/voices.py CAST)
window.VOICE_OF = { rohanT: 'rohan', kid: 'kid', landlord: 'lineman' };
