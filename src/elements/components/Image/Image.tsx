import { useEffect, useEffectEvent } from "react";

import { useImageFadeIn } from "hooks/useImageFadeIn/useImageFadeIn";

import { Fader, StyledImage } from "./Image.styles";

interface ImageProps {
    alt: string;
    aspectRatio?: string;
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

    const reportLoaded = useEffectEvent(() => onLoad?.());

    // Instead of the load event, which is missed if the image loads before hydration
    useEffect(() => {
        if (isLoaded) reportLoaded();
    }, [isLoaded, src]);

    return (
        <>
            <StyledImage
                ref={imageRef}
                alt={alt}
                $aspectRatio={aspectRatio}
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
                onLoad={markLoaded}
            />
            {fadeInOnLoad && <Fader aria-hidden $isLoaded={isLoaded} />}
        </>
    );
};

export default Image;
