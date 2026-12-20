import { useImageFadeIn } from "hooks/useImageFadeIn/useImageFadeIn";

import { Fader, StyledImage } from "./Image.styles";

interface ImageProps {
    alt: string;
    aspectRatio?: string;
    className?: string;
    decoding?: "sync" | "async" | "auto";
    fadeInOnLoad?: boolean;
    fetchPriority?: "high" | "low" | "auto";
    height?: string;
    loading?: "lazy" | "eager";
    margin?: string;
    sizes?: string;
    src: string;
    srcSet?: string;
    width?: string;
    onError?: () => void;
    onLoad?: () => void;
}

const Image = ({
    alt,
    aspectRatio,
    className,
    decoding = "sync",
    fadeInOnLoad,
    fetchPriority,
    height,
    loading = "eager",
    margin,
    sizes,
    src,
    srcSet,
    width,
    onError,
    onLoad,
}: ImageProps) => {
    const { imageRef, isLoaded, markLoaded } = useImageFadeIn(src);

    return (
        <>
            <StyledImage
                ref={imageRef}
                alt={alt}
                $aspectRatio={aspectRatio}
                className={className}
                decoding={decoding}
                fetchPriority={fetchPriority}
                $height={height}
                loading={loading}
                $margin={margin}
                sizes={sizes}
                src={src}
                srcSet={srcSet}
                $width={width}
                onError={onError}
                onLoad={() => {
                    markLoaded();
                    onLoad?.();
                }}
            />
            {fadeInOnLoad && <Fader aria-hidden $isLoaded={isLoaded} />}
        </>
    );
};

export default Image;
