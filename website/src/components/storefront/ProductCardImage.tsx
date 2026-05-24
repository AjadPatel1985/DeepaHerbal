import {
  PRODUCT_CARD_IMAGE_SIZE,
  PRODUCT_CARD_IMAGE_SIZES,
} from "../../constants/productImage";

type ProductCardImageProps = {
  src: string;
  alt: string;
  className?: string;
};

/**
 * 1:1 product image slot for 800×800 uploads (`object-cover`).
 */
export function ProductCardImage({ src, alt, className }: ProductCardImageProps) {
  const frameClass = ["relative aspect-square overflow-hidden bg-[#f1f3f4]", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={frameClass}>
      <img
        src={src}
        alt={alt}
        width={PRODUCT_CARD_IMAGE_SIZE}
        height={PRODUCT_CARD_IMAGE_SIZE}
        sizes={PRODUCT_CARD_IMAGE_SIZES}
        className="h-full w-full object-cover object-center"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
