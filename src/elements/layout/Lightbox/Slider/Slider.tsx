import { artworkData } from "data/artworkData/artworkData";
import { useStore } from "hooks/useStore";

import { InnerSliderContainer, SliderContainer } from "./Slider.styles";
import SliderThumbnail from "./SliderThumbnail/SliderThumbnail";

const Slider = () => {
    const activeIndex = useStore((state) => state.activeIndex);
    const setActiveIndex = useStore((state) => state.setActiveIndex);

    return (
        <SliderContainer>
            <InnerSliderContainer $activeIndex={activeIndex} role="list">
                {artworkData.map((artwork, index) => (
                    <SliderThumbnail
                        key={artwork.title}
                        index={index}
                        isActive={index === activeIndex}
                        artwork={artwork}
                        onSelect={setActiveIndex}
                    />
                ))}
            </InnerSliderContainer>
        </SliderContainer>
    );
};

export default Slider;
