import Image from "next/image";

const PLATES = [
  ["Bacon Eggs Benedict", "bacon-eggs-benedict"], ["Herb-infused Pesto Pasta", "herb-infused-pesto-pasta-with-ukoy"], ["Shrimp Royale Burger", "shrimp-royale-burger"], ["Feta Melon Garden", "feta-melon-garden"],
  ["Salmon Eggs Benedict", "salmon-eggs-benedict"], ["Classic Club Sandwich", "classic-club-sandwich"], ["Seasonal Garden Egg Salad", "seasonal-garden-egg-salad"], ["Shrimp Aglio e Olio", "shrimp-aglio-e-olio-pasta-with-ukoy"],
  ["Mushroom Open Toast", "mushroom-open-toast"], ["Chicken Harvest Bowl", "chicken-harvest-bowl"], ["Tomato Meatball Bolognese", "tomato-meatball-bolognese-pasta-with-puto-cheese"], ["The Garden BLT", "the-garden-blt"],
  ["Classic Bruschetta Toast", "classic-bruschetta-open-toast"], ["Atlantic Salmon Garden", "atlantic-salmon-garden"], ["Chicken Alfredo Pasta", "chicken-alfredo-pasta-with-puto-cheese"], ["Golden Cheese & Ham Toastie", "golden-cheese-ham-toastie"],
  ["Truffle Mushroom Pasta", "truffle-mushroom-cream-pasta-with-ukoy"], ["Chicken Sunrise Sandwich", "chicken-sunrise-sandwich"],
];

/** Every dish on the menu, modeled in Blender and laid along one long table. */
export const Plates = () => (
  <ul tabIndex={0} aria-label="The 18 dishes" className="flex gap-4 overflow-x-auto rounded-[14px] bg-[radial-gradient(ellipse_at_50%_30%,#5a3320,#2a180f_75%)] px-5 pb-5 pt-7 text-[#f6efe4] @3xl:gap-6 @3xl:px-8 @3xl:pt-9">
    {PLATES.map(([name, file], i) => (
      <li key={file} className={`group w-[132px] flex-none text-center @3xl:w-[168px] ${i % 2 ? "pt-6" : ""}`}>
        <span className="relative block aspect-square transition-transform duration-700 ease-out-soft group-hover:rotate-[24deg]">
          <Image src={`/media/cafe/plates/${file}.webp`} alt="" fill sizes="168px" className="object-contain drop-shadow-[0_10px_10px_rgb(0_0_0/.4)]" />
        </span>
        <span className="mt-3 block text-sm font-medium leading-[1.35]">{name}</span>
      </li>
    ))}
  </ul>
);
