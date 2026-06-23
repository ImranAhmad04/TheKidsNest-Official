export interface Product {
  id: string
  brand: string
  productName: string
  system: string
  size: string
  weightRange: string
  packQty: string
  price: number
}

export const products: Product[] = [
  // Supermom Super Pant
  { id: '1', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'S', weightRange: '0–8 kg', packQty: '42 pcs', price: 900 },
  { id: '2', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'M', weightRange: '6–12 kg', packQty: '40 pcs', price: 900 },
  { id: '3', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'L', weightRange: '8–15 kg', packQty: '34 pcs', price: 900 },
  { id: '4', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'XL', weightRange: '12–20 kg', packQty: '32 pcs', price: 900 },
  { id: '5', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'XXL', weightRange: '14–25 kg', packQty: '24 pcs', price: 900 },
  { id: '6', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'S', weightRange: '0–8 kg', packQty: '60 pcs', price: 1200 },
  { id: '7', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'M', weightRange: '6–12 kg', packQty: '50 pcs', price: 1200 },
  { id: '8', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'L', weightRange: '8–15 kg', packQty: '48 pcs', price: 1200 },
  { id: '9', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'XL', weightRange: '12–20 kg', packQty: '44 pcs', price: 1200 },
  { id: '10', brand: 'Supermom', productName: 'Super Pant', system: 'Pant', size: 'XXL', weightRange: '14–25 kg', packQty: '34 pcs', price: 1200 },

  // Avonee Pants Baby Diaper
  { id: '11', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'S', weightRange: '4–8 kg', packQty: '42 pcs', price: 890 },
  { id: '12', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'S', weightRange: '4–8 kg', packQty: '60 pcs', price: 1200 },
  { id: '13', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'M', weightRange: '7–12 kg', packQty: '40 pcs', price: 890 },
  { id: '14', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'M', weightRange: '7–12 kg', packQty: '56 pcs', price: 1200 },
  { id: '15', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'L', weightRange: '9–14 kg', packQty: '34 pcs', price: 890 },
  { id: '16', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'L', weightRange: '9–14 kg', packQty: '48 pcs', price: 1200 },
  { id: '17', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'XL', weightRange: '12–17 kg', packQty: '32 pcs', price: 890 },
  { id: '18', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'XL', weightRange: '12–17 kg', packQty: '44 pcs', price: 1200 },
  { id: '19', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'XXL', weightRange: '14–25 kg', packQty: '24 pcs', price: 890 },
  { id: '20', brand: 'Avonee', productName: 'Avonee Pants Baby Diaper', system: 'Pant', size: 'XXL', weightRange: '14–25 kg', packQty: '34 pcs', price: 1200 },
  
  // Avonee Belt Newborn Diaper
  { id: '21', brand: 'Avonee', productName: 'Avonee Belt Newborn Diaper', system: 'Belt/Tape', size: 'NB', weightRange: '2–5 kg', packQty: '20 pcs', price: 600 },
  
  // Avonee Belt Baby Diaper
  { id: '22', brand: 'Avonee', productName: 'Avonee Belt Baby Diaper', system: 'Belt/Tape', size: 'XXL', weightRange: '16 kg+', packQty: '24 pcs', price: 1100 },

  // Mina Baby Diaper Pant
  { id: '23', brand: 'Mina', productName: 'Mina Baby Diaper Pant', system: 'Pant', size: 'S', weightRange: '4–8 kg', packQty: '50 pcs', price: 700 },
  { id: '24', brand: 'Mina', productName: 'Mina Baby Diaper Pant', system: 'Pant', size: 'M', weightRange: '5–12 kg', packQty: '50 pcs', price: 700 },
  { id: '25', brand: 'Mina', productName: 'Mina Baby Diaper Pant', system: 'Pant', size: 'L', weightRange: '9–16 kg', packQty: '50 pcs', price: 750 },
  { id: '26', brand: 'Mina', productName: 'Mina Baby Diaper Pant', system: 'Pant', size: 'XL', weightRange: '12–17 kg', packQty: '50 pcs', price: 1080 },
  { id: '27', brand: 'Mina', productName: 'Mina Baby Diaper Pant', system: 'Pant', size: 'XXL', weightRange: '17–25 kg', packQty: '50 pcs', price: 1100 },

  // Twinkle Savlon Twinkle Baby Pant Diaper
  { id: '28', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'S', weightRange: 'Up to 8 kg', packQty: '42 pcs', price: 890 },
  { id: '29', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'S', weightRange: 'Up to 8 kg', packQty: '60 pcs', price: 1200 },
  { id: '30', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'M', weightRange: '6–12 kg', packQty: '40 pcs', price: 1100 },
  { id: '31', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'M', weightRange: '6–12 kg', packQty: '50 pcs', price: 1200 },
  { id: '32', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'L', weightRange: '9–14 kg', packQty: '34 pcs', price: 1100 },
  { id: '33', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'L', weightRange: '9–14 kg', packQty: '48 pcs', price: 1200 },
  { id: '34', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'XL', weightRange: '11–25 kg', packQty: '32 pcs', price: 1100 },
  { id: '35', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'XL', weightRange: '11–25 kg', packQty: '44 pcs', price: 1200 },
  { id: '36', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Pant Diaper', system: 'Pant', size: 'XXL', weightRange: '15–30 kg', packQty: '34 pcs', price: 1200 },

  // Twinkle Savlon Twinkle Baby Belt Diaper
  { id: '37', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'S', weightRange: 'Up to 8 kg', packQty: '44 pcs', price: 1150 },
  { id: '38', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'S', weightRange: 'Up to 8 kg', packQty: '30 pcs', price: 850 },
  { id: '39', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'M', weightRange: '6–11 kg', packQty: '40 pcs', price: 1100 },
  { id: '40', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'M', weightRange: '6–11 kg', packQty: '28 pcs', price: 850 },
  { id: '41', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'L', weightRange: '7–18 kg', packQty: '36 pcs', price: 1100 },
  { id: '42', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'L', weightRange: '7–18 kg', packQty: '26 pcs', price: 850 },
  { id: '43', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'XL', weightRange: '11–25 kg', packQty: '32 pcs', price: 1100 },
  { id: '44', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'XL', weightRange: '11–25 kg', packQty: '24 pcs', price: 850 },
  { id: '45', brand: 'Twinkle', productName: 'Savlon Twinkle Baby Belt Diaper', system: 'Belt', size: 'XXL', weightRange: '15–30 kg', packQty: '24 pcs', price: 1100 },

  // Savlon Twinkle Baby Pant Diaper
  { id: '46', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'S', weightRange: '3–8 kg', packQty: '42', price: 890 },
  { id: '47', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'M', weightRange: '6–12 kg', packQty: '40', price: 890 },
  { id: '48', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'L', weightRange: '8–15 kg', packQty: '34', price: 890 },
  { id: '49', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'XL', weightRange: '12–20 kg', packQty: '32', price: 890 },
  { id: '50', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'XXL', weightRange: '14–25 kg', packQty: '24', price: 890 },
  { id: '51', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'L', weightRange: '8–15 kg', packQty: '48', price: 1200 },
  { id: '52', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'XL', weightRange: '12–20 kg', packQty: '44', price: 1200 },
  { id: '53', brand: 'Savlon', productName: 'Twinkle Baby Pant Diaper', system: 'Pant', size: 'XXL', weightRange: '14–25 kg', packQty: '34', price: 1200 },

  // NeoCare Baby Diaper Premium
  { id: '54', brand: 'NeoCare', productName: 'Baby Diaper Premium', system: 'Belt/Tape', size: 'NB', weightRange: '0–4 kg', packQty: '20 pcs', price: 640 },
  { id: '55', brand: 'NeoCare', productName: 'Baby Diaper Premium', system: 'Belt/Tape', size: 'S', weightRange: '3–6 kg', packQty: '50 pcs', price: 1200 },
  { id: '56', brand: 'NeoCare', productName: 'Baby Diaper Premium', system: 'Belt/Tape', size: 'M', weightRange: '4–9 kg', packQty: '50 pcs', price: 1450 },
  { id: '57', brand: 'NeoCare', productName: 'Baby Diaper Premium', system: 'Belt/Tape', size: 'L', weightRange: '7–18 kg', packQty: '50 pcs', price: 1650 },
  { id: '58', brand: 'NeoCare', productName: 'Baby Diaper Premium', system: 'Belt/Tape', size: 'XL', weightRange: '11–25 kg', packQty: '50 pcs', price: 1950 },

  // Fresh Happy Nappy Pant Diaper
  { id: '59', brand: 'Fresh', productName: 'Happy Nappy Pant Diaper', system: 'Pant', size: 'S', weightRange: '4–8 kg', packQty: '42 pcs', price: 890 },
  { id: '60', brand: 'Fresh', productName: 'Happy Nappy Pant Diaper', system: 'Pant', size: 'M', weightRange: '7–12 kg', packQty: '40 pcs', price: 890 },
  { id: '61', brand: 'Fresh', productName: 'Happy Nappy Pant Diaper', system: 'Pant', size: 'L', weightRange: '9–14 kg', packQty: '34 pcs', price: 890 },
  { id: '62', brand: 'Fresh', productName: 'Happy Nappy Pant Diaper', system: 'Pant', size: 'XL', weightRange: '12–17 kg', packQty: '32 pcs', price: 890 },
  { id: '63', brand: 'Fresh', productName: 'Happy Nappy Pant Diaper', system: 'Pant', size: 'XXL', weightRange: '15–25 kg', packQty: '24 pcs', price: 890 },

  // Comfort Care Comfort Baby Pant Diaper
  { id: '64', brand: 'Comfort Care', productName: 'Comfort Baby Pant Diaper', system: 'Pant', size: 'S', weightRange: '3–8 kg', packQty: '42', price: 880 },
  { id: '65', brand: 'Comfort Care', productName: 'Comfort Baby Pant Diaper', system: 'Pant', size: 'M', weightRange: '7–12 kg', packQty: '40', price: 880 },
  { id: '66', brand: 'Comfort Care', productName: 'Comfort Baby Pant Diaper', system: 'Pant', size: 'L', weightRange: '9–14 kg', packQty: '36', price: 880 },
  { id: '67', brand: 'Comfort Care', productName: 'Comfort Baby Pant Diaper', system: 'Pant', size: 'XL', weightRange: '12–17 kg', packQty: '32', price: 880 },
  { id: '68', brand: 'Comfort Care', productName: 'Comfort Baby Pant Diaper', system: 'Pant', size: 'XXL', weightRange: '16–25 kg', packQty: '26', price: 880 },
  { id: '69', brand: 'Comfort Care', productName: 'Comfort Baby Pant Diaper', system: 'Pant', size: 'XXXL', weightRange: '20–28 kg', packQty: '24', price: 880 },
]
