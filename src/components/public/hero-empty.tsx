import { CatLine, Sprig, Star } from '@/components/brand/decor';
import { CategoryIcon } from '@/lib/icons';

const RAIL = ['dress', 'shirt-buttons', 'jacket', 'skirt'];

/** Portada sin fotografías: un perchero dibujado con los íconos de categoría. No representa prendas reales. */
export function HeroEmpty() {
  return (
    <div className="relative size-full overflow-hidden bg-sage-soft text-forest" role="img" aria-label="Ilustración de un perchero con prendas y un gato">
      <span className="absolute -right-[18%] -bottom-[22%] h-[58%] w-[95%] rounded-[56%_44%_30%_70%/64%_58%_42%_36%] bg-pistachio" />
      <span className="absolute -bottom-[26%] -left-[22%] h-[50%] w-[85%] rounded-[44%_56%_62%_38%/60%_52%_48%_40%] bg-sage/70" />
      <span className="absolute top-[21%] right-[10%] left-[16%] h-[1.5px] bg-forest" />
      <ul className="absolute top-[21%] right-[11%] left-[17%] flex justify-between" aria-hidden>
        {RAIL.map((icon) => (
          <li key={icon} className="flex w-[22%] flex-col items-center">
            <span className="h-4 w-px bg-forest md:h-6" />
            <CategoryIcon icon={icon} className="h-auto w-full" strokeWidth={0.7} />
          </li>
        ))}
      </ul>
      <CatLine className="absolute bottom-[7%] left-[12%] h-[36%]" />
      <Sprig className="absolute right-[9%] bottom-[5%] h-[42%] rotate-6" />
      <Star className="absolute top-[9%] right-[14%] size-5" />
      <Star className="absolute bottom-[38%] left-[52%] size-3.5" />
    </div>
  );
}
