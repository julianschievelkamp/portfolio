import { contentData } from "data/contentData";
import Headline from "elements/components/Headline/Headline";
import Image from "elements/components/Image/Image";
import Text from "elements/components/Text/Text";

import {
    ArtistWrapper,
    PortraitCaption,
    PortraitFigure,
    TextWrapper,
} from "./Artist.styles";

const { headline, image, paragraphs } = contentData.about.artist;

const Artist = () => (
    <section>
        <Headline type="h2" visuallyHidden>
            {headline}
        </Headline>
        <ArtistWrapper>
            <PortraitFigure>
                <Image
                    alt={image.alt}
                    aspectRatio={image.aspectRatio}
                    fadeInOnLoad
                    fetchPriority="high"
                    height="auto"
                    src={image.src}
                    width="100%"
                />
                <PortraitCaption>{image.caption}</PortraitCaption>
            </PortraitFigure>
            <TextWrapper>
                {paragraphs.map((paragraph, index) => (
                    <Text key={index} fontSize="0.875rem">
                        {paragraph}
                    </Text>
                ))}
            </TextWrapper>
        </ArtistWrapper>
    </section>
);

export default Artist;
