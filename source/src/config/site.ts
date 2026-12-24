/* =====================================================================
   EAT SQUARE – ALL SETTINGS AND THE MENU LIVE IN THIS ONE FILE
   Change a value, save, and the website updates. Nothing else to edit.
   ===================================================================== */

export type CategoryId =
  | "broast"
  | "strips"
  | "wraps"
  | "burgers"
  | "sandwich"
  | "fries"
  | "pizza"
  | "pasta"
  | "shakes"
  | "scoops"
  | "sundaes";

export interface MenuItem {
  /** Item code. Also the photo file name: public/img/items/<code>.jpg */
  code: string;
  cat: CategoryId;
  name: string;
  desc: string;
  /** Price in rupees */
  price: number;
  /** true = veg (green mark), false = non-veg (red mark) */
  veg: boolean;
  /** Add `soldOut: true` to show "Sold out" and hide the Add button */
  soldOut?: boolean;
}

/* ---------------------------------------------------------------------
   1. SETTINGS
   --------------------------------------------------------------------- */
export const SITE = {
  /** true  = shows the dark "Website preview by 2AM" strip and tells
              search engines not to list the site (noindex).
      false = the live, official site. */
  previewMode: true,

  /** true = pause online ordering (people can still browse and call). */
  orderingPaused: false,

  name: "Eat Square",

  /** WhatsApp number that receives orders: country code, no + or spaces. */
  whatsappNumber: "916309290884",
  /** Phone number as dialled and as shown. */
  phoneTel: "+916309290884",
  phoneDisplay: "+91 63092 90884",

  address: "Beside Petrol Pump, Rethibowli, Gudimalkapur, Hyderabad, Telangana 500028",
  /** Map pin (latitude, longitude). */
  mapLat: 17.3956939,
  mapLng: 78.4301328,

  /** Opening hours in India time (IST), as minutes after midnight.
      13 * 60 = 1:00 PM. 30 = 12:30 AM (closing is after midnight). */
  openMinutes: 13 * 60,
  closeMinutes: 30,
  hoursText: "Open daily 1:00 PM – 12:30 AM",

  /** Smallest food total (₹) accepted for delivery. */
  minDelivery: 200,
  /** Packing charge (₹) per item. Never charged for dine-in. */
  packingPerItem: 10,

  /** Estimated time for each order type. */
  eta: {
    delivery: "40–50 min",
    takeaway: "20–25 min",
    dinein: "15–20 min",
  },

  /** FSSAI licence number. Leave empty ("") to hide it from the footer. */
  fssaiNumber: "",
} as const;

/* ---------------------------------------------------------------------
   2. MENU CATEGORIES (in the order they appear)
      tabPhoto = item code whose photo is shown on the category tab
   --------------------------------------------------------------------- */
export const CATEGORIES: { id: CategoryId; name: string; tabPhoto: string }[] = [
  { id: "broast", name: "Chicken Broast", tabPhoto: "br8" },
  { id: "strips", name: "Chicken Strips", tabPhoto: "st6" },
  { id: "wraps", name: "Wraps", tabPhoto: "wr-fish" },
  { id: "burgers", name: "Burgers", tabPhoto: "bg-zinger" },
  { id: "sandwich", name: "Sandwich", tabPhoto: "sw-chicken" },
  { id: "fries", name: "French Fries", tabPhoto: "ff-loaded" },
  { id: "pizza", name: "Pizza", tabPhoto: "pz-chicken" },
  { id: "pasta", name: "Pasta & Salads", tabPhoto: "ps-cpasta" },
  { id: "shakes", name: "Milk Shakes", tabPhoto: "ms-oreo" },
  { id: "scoops", name: "Ice Cream Scoops", tabPhoto: "ic-straw" },
  { id: "sundaes", name: "Sundaes", tabPhoto: "su-awful" },
];

/* ---------------------------------------------------------------------
   3. MENU ITEMS
      To change a price: edit the number after `price:`.
      To mark an item sold out: add `soldOut: true` before the closing }.
        e.g. { code: "br4", ..., veg: false, soldOut: true },
   --------------------------------------------------------------------- */
export const MENU: MenuItem[] = [
  // Chicken Broast
  { code: "br4", cat: "broast", name: "Broasted Chicken – 4 Pcs", desc: "Crunchy outside, juicy inside. Pressure-fried fresh.", price: 320, veg: false },
  { code: "br6", cat: "broast", name: "Broasted Chicken – 6 Pcs", desc: "Six crispy broasted pieces to share.", price: 460, veg: false },
  { code: "br8", cat: "broast", name: "Broasted Chicken – 8 Pcs", desc: "The family bucket: eight crispy pieces.", price: 600, veg: false },
  // Chicken Strips
  { code: "st4", cat: "strips", name: "Chicken Strips – 4 Pcs", desc: "Boneless crispy strips with dip.", price: 200, veg: false },
  { code: "st6", cat: "strips", name: "Chicken Strips – 6 Pcs", desc: "Six boneless crispy strips with dip.", price: 300, veg: false },
  // Wraps
  { code: "wr-chicken", cat: "wraps", name: "Chicken Wrap", desc: "Crispy chicken, fresh veggies and creamy mayo.", price: 140, veg: false },
  { code: "wr-paneer", cat: "wraps", name: "Paneer Wrap", desc: "Spiced paneer, onions and sauces.", price: 140, veg: true },
  { code: "wr-fish", cat: "wraps", name: "Fish Wrap", desc: "Golden fried fish with slaw. A customer favourite.", price: 160, veg: false },
  // Burgers
  { code: "bg-veg", cat: "burgers", name: "Veg Burger", desc: "Crispy veg patty, lettuce and tomato.", price: 100, veg: true },
  { code: "bg-chicken", cat: "burgers", name: "Chicken Burger", desc: "Crispy chicken, lettuce and mayo.", price: 120, veg: false },
  { code: "bg-zinger", cat: "burgers", name: "Zinger Burger", desc: "Spicy crunchy zinger fillet with cheese.", price: 140, veg: false },
  // Sandwich
  { code: "sw-veg", cat: "sandwich", name: "Veg Sandwich", desc: "Grilled with fresh vegetables.", price: 80, veg: true },
  { code: "sw-chicken", cat: "sandwich", name: "Chicken Sandwich", desc: "Grilled with a chicken filling.", price: 100, veg: false },
  { code: "sw-paneer", cat: "sandwich", name: "Paneer Sandwich", desc: "Grilled with a paneer filling.", price: 100, veg: true },
  // French Fries
  { code: "ff-salted", cat: "fries", name: "Salted Fries", desc: "Golden and crispy.", price: 90, veg: true },
  { code: "ff-peri", cat: "fries", name: "Peri Peri Fries", desc: "Tossed in peri peri masala.", price: 100, veg: true },
  { code: "ff-loaded", cat: "fries", name: "Chicken Loaded Fries", desc: "Fries loaded with chicken and sauces.", price: 150, veg: false },
  { code: "ff-cnug", cat: "fries", name: "Chicken Nuggets", desc: "Crispy bite-size nuggets.", price: 100, veg: false },
  { code: "ff-vnug", cat: "fries", name: "Veg Nuggets", desc: "Crispy veg nuggets with dip.", price: 90, veg: true },
  // Pizza
  { code: "pz-marg", cat: "pizza", name: "Margherita Pizza", desc: "Tomato sauce and mozzarella.", price: 150, veg: true },
  { code: "pz-veg", cat: "pizza", name: "Veg Supreme Pizza", desc: "Loaded with vegetables.", price: 170, veg: true },
  { code: "pz-paneer", cat: "pizza", name: "Paneer Pizza", desc: "Spiced paneer, onion and capsicum.", price: 200, veg: true },
  { code: "pz-chicken", cat: "pizza", name: "Chicken Pizza", desc: "Chicken pieces, onion and capsicum.", price: 200, veg: false },
  // Pasta & Salads
  { code: "ps-vsalad", cat: "pasta", name: "Veg Salad", desc: "Fresh greens and vegetables.", price: 130, veg: true },
  { code: "ps-csalad", cat: "pasta", name: "Chicken Salad", desc: "Greens topped with chicken.", price: 150, veg: false },
  { code: "ps-vpasta", cat: "pasta", name: "Veg Pasta", desc: "Penne with vegetables.", price: 150, veg: true },
  { code: "ps-cpasta", cat: "pasta", name: "Chicken Pasta", desc: "Penne with chicken.", price: 170, veg: false },
  // Milk Shakes
  { code: "ms-vanilla", cat: "shakes", name: "Vanilla Shake", desc: "Thick and creamy.", price: 140, veg: true },
  { code: "ms-coffee", cat: "shakes", name: "Cold Coffee", desc: "Chilled and refreshing. A customer favourite.", price: 140, veg: true },
  { code: "ms-choc", cat: "shakes", name: "Chocolate Shake", desc: "Rich chocolate.", price: 140, veg: true },
  { code: "ms-straw", cat: "shakes", name: "Strawberry Shake", desc: "Sweet strawberry.", price: 140, veg: true },
  { code: "ms-mango", cat: "shakes", name: "Mango Shake", desc: "Fresh mango flavour.", price: 140, veg: true },
  { code: "ms-mocha", cat: "shakes", name: "Mocha Freeze", desc: "Coffee meets chocolate.", price: 140, veg: true },
  { code: "ms-butter", cat: "shakes", name: "Butterscotch Shake", desc: "Caramel-sweet and crunchy.", price: 160, veg: true },
  { code: "ms-oreo", cat: "shakes", name: "Oreo Shake", desc: "Blended with Oreo cookies.", price: 160, veg: true },
  { code: "ms-kitkat", cat: "shakes", name: "KitKat Shake", desc: "Blended with KitKat.", price: 180, veg: true },
  { code: "ms-dryfruit", cat: "shakes", name: "Dry Fruit Shake", desc: "Topped with nuts.", price: 180, veg: true },
  // Ice Cream Scoops
  { code: "ic-vanilla", cat: "scoops", name: "Vanilla Scoop", desc: "One scoop.", price: 50, veg: true },
  { code: "ic-straw", cat: "scoops", name: "Strawberry Scoop", desc: "One scoop.", price: 50, veg: true },
  { code: "ic-mango", cat: "scoops", name: "Mango Scoop", desc: "One scoop.", price: 60, veg: true },
  { code: "ic-choc", cat: "scoops", name: "Chocolate Scoop", desc: "One scoop.", price: 60, veg: true },
  { code: "ic-butter", cat: "scoops", name: "Butterscotch Scoop", desc: "One scoop.", price: 60, veg: true },
  { code: "ic-currant", cat: "scoops", name: "Black Currant Scoop", desc: "One scoop.", price: 70, veg: true },
  { code: "ic-belgian", cat: "scoops", name: "Belgian Dark Chocolate Scoop", desc: "One scoop.", price: 70, veg: true },
  { code: "ic-dryfruit", cat: "scoops", name: "Dry Fruit Scoop", desc: "One scoop.", price: 70, veg: true },
  // Sundaes
  { code: "su-awful", cat: "sundaes", name: "Awful Wowful", desc: "House sundae.", price: 180, veg: true },
  { code: "su-mocha", cat: "sundaes", name: "Mocha Lava Java", desc: "House sundae.", price: 180, veg: true },
  { code: "su-fudge", cat: "sundaes", name: "Fudgeanna", desc: "House sundae.", price: 180, veg: true },
  { code: "su-daddy", cat: "sundaes", name: "Big Daddy Cool", desc: "House sundae.", price: 180, veg: true },
  { code: "su-iceland", cat: "sundaes", name: "Magical Iceland", desc: "House sundae.", price: 180, veg: true },
  { code: "su-tropical", cat: "sundaes", name: "Tropical Temptations", desc: "House sundae.", price: 180, veg: true },
];

/* ---------------------------------------------------------------------
   4. FAVOURITES ROW ("One bite. You'll get it.") – item codes, in order
   --------------------------------------------------------------------- */
export const FAVOURITES: string[] = [
  "br4",
  "wr-fish",
  "bg-zinger",
  "pz-chicken",
  "ff-loaded",
  "ms-coffee",
  "ms-oreo",
];

/* ===================== end of the editable part ===================== */

export const itemPhoto = (code: string) => `${import.meta.env.BASE_URL}img/items/${code}.jpg`;
