import Badge1 from "assets/img/badge1.png";
import Badge2 from "assets/img/badge2.jpg";
import Badge3 from "assets/img/badge3.png";
import Profile from "assets/img/profile.jpg";
import SelfPortrait from "assets/img/self_portrait.jpg";
import { printFacts } from "data/printData";
import Link from "elements/components/Link/Link";

export const contentData = {
    title: (
        <>
            Julian
            <br />
            Schievelkamp
            <br />
            CGN #1994
        </>
    ),
    sidebar: {
        intro: "Visual artist and fine art photographer highlighting the synergies of classic photography and CGI.",
        work: "Work",
        legal: "Legal",
        footer: (
            <>
                © Julian Schievelkamp
                <br />
                All rights reserved.
            </>
        ),
    },
    portfolio: {
        headline: "Portfolio",
    },
    about: {
        artist: {
            headline: "About the Artist",
            image: {
                alt: "Black and white portrait of Julian Schievelkamp in a denim jacket, sitting on a wooden chair floating among clouds and mist.",
                aspectRatio: "3/4",
                caption: "Self-portrait of Julian Schievelkamp",
                src: SelfPortrait,
            },
            text: [
                <>
                    Julian Schievelkamp (b. 1994) makes images of things that
                    don't quite exist. Based in Cologne, he moves freely between
                    analog film and the computer, and his favourite part is
                    where the two run into each other.
                </>,
                <>
                    His work keeps returning to something that's hard to
                    photograph: what it feels like when the senses blur. A sound
                    has a colour, a memory has a texture, and everything you
                    perceive folds into one single picture. Synaesthetic and
                    psychedelic experiences have shaped the way he sees, and his
                    images try to hold on to those moments just long enough to
                    look at them.
                </>,
                <>
                    Along the way the work has found an audience. It won the
                    Prix de la Photographie Paris in 2017 and earned him the
                    title <i>Fine Art Photographer of the Year</i> at the 5th
                    Fine Art Photography Awards in 2019. It has been shown in
                    London, Berlin and Cologne, and in more than 100
                    YellowKorner galleries around the world.
                </>,
                <i>
                    If one of his images stays with you: fine art prints are
                    available in various formats and sizes. For collaborations,
                    commissions or just to say hello, reach out via{" "}
                    <Link
                        href="mailto:mail@julianschievelkamp.com"
                        target="_blank"
                    >
                        email
                    </Link>{" "}
                    or social media.
                </i>,
            ],
            social: {
                image: {
                    alt: "Instagram Profile",
                    aspectRatio: "1/1",
                    src: Profile,
                },
                link: "https://www.instagram.com/julianschievelkamp/",
                name: "Julian Schievelkamp",
                profile: "@julianschievelkamp",
            },
        },
        references: {
            headline: "Selected References",
            sections: [
                {
                    title: (
                        <>
                            <b>Publications</b>
                            <br />
                            2015—present
                        </>
                    ),
                    lists: [
                        [
                            <>
                                Foundation
                                <br />
                                <span>NFT Auctions</span>
                            </>,
                            <>
                                Singulart
                                <br />
                                <span>Limited Edition Prints</span>
                            </>,
                            <>YellowKorner Galleries</>,
                            <>
                                <Link
                                    href="https://www.vogue.com/photovogue/photographers/71498"
                                    target="_blank"
                                >
                                    PhotoVogue
                                </Link>
                            </>,
                            <>
                                Art + Commerce
                                <br />
                                <span>PhotoVogue Collection</span>
                            </>,
                        ],
                        [
                            <>Marie Claire Maison 11/17</>,
                            <>
                                <Link
                                    href="https://www.worldphoto.org/blogs/15-03-17/human-transformation-beauty-and-darkness-julian-schievelkamp-2017-swpa"
                                    target="_blank"
                                >
                                    Interview by Matthew Oxley
                                </Link>
                                <br />
                                <span>World Photography Organisation</span>
                            </>,
                            <>
                                <Link
                                    href="https://www.szerokikadr.pl/inspiracje/julian-schievelkamp"
                                    target="_blank"
                                >
                                    Inspiracje: Julian Schievelkamp
                                </Link>
                                <br />
                                <span>Szeroki Kadr by Nikon (polish)</span>
                            </>,
                        ],
                        [
                            <>
                                SWPA exhibition 2016 & 2017
                                <br />
                                <span>Somerset House, London</span>
                            </>,
                            <>
                                photokina 09/2016
                                <br />
                                <span>Koelnmesse, Cologne</span>
                            </>,
                            <>
                                UPdate 2017
                                <br />
                                <span>Titanic Hotel, Berlin</span>
                            </>,
                        ],
                    ],
                },
                {
                    title: (
                        <>
                            <b>Awards</b>
                            <br />
                            2015—present
                        </>
                    ),
                    lists: [
                        [
                            <>
                                ProfiFoto Scholarship
                                <br />
                                <span>Fotoakademie-Koeln</span>
                            </>,
                            <>Canon Sponsoring Award</>,
                            <>PIC Förderpreis Selected 2018</>,
                        ],
                        [
                            <>
                                Fine Art Photography Awards
                                <br />
                                <span>2019: Grand Prize Winner</span>
                                <br />
                                <span>2016: Nominee "Fine Art"</span>
                            </>,
                            <>
                                ND Awards
                                <br />
                                <span>2019: 1st Place (Gold) "Open Theme"</span>
                            </>,
                            <>
                                Prix de la Photographie Paris
                                <br />
                                <span>2019: Honorable Mention "Fine Art"</span>
                                <br />
                                <span>
                                    2017: 1st Place (Gold) "Self-Portrait"
                                </span>
                            </>,
                            <>
                                Sony World Photography Awards
                                <br />
                                <span>2017: Shortlist "Enhanced"</span>
                                <br />
                                <span>2016: Commended "Enhanced"</span>
                            </>,
                            <>
                                GoSee Awards
                                <br />
                                <span>2017: Silver, Best Portfolio</span>
                            </>,
                            <>
                                International Photo Awards
                                <br />
                                <span>2016: Honorable Mention "Portrait"</span>
                                <br />
                                <span>2016: Honorable Mention "Other"</span>
                            </>,
                        ],
                    ],
                },
            ],
        },
        badges: {
            headline: "First Prize Winner",
            items: {
                fapa: {
                    image: Badge1,
                    alt: "Fine Art Photography Awards",
                    link: "https://fineartphotoawards.com/winners-gallery/fapa-2018-2019/amateur/grand-prize",
                },
                px3: {
                    image: Badge2,
                    alt: "Prix de la Photographie Paris",
                    link: "https://px3.fr/winners/px3/2017/",
                },
                nd: {
                    image: Badge3,
                    alt: "ND Awards",
                    link: "https://ndawards.net/winners-gallery/nd-awards-2019/non-professional/open-theme/735/gold-award/",
                },
            },
        },
    },
    // TODO: Check every statement about prints before going live
    prints: [
        {
            headline: "Fine Art Prints",
            paragraphs: [
                "Selected works are available as limited fine art prints. Every print is made to order, signed and numbered by hand and comes with a certificate of authenticity.",
            ],
            items: printFacts,
        },
        {
            headline: "How it works",
            ordered: true,
            items: [
                "Open an artwork in the portfolio and choose “print from …” below its title.",
                "Pick a size and send your request. It is not an order yet and costs nothing.",
                "I'll reply by email with availability, shipping costs and delivery time.",
                // TODO: Name the payment methods
                "Once you confirm, you receive an invoice. Your print is produced after payment.",
                "Your print is signed, numbered and shipped together with its certificate.",
            ],
        },
        {
            headline: "Limited editions",
            paragraphs: [
                "Every size of an artwork is printed in its own limited edition. Once an edition is sold out, that size will never be printed again. The edition size is shown with each size when you request a print.",
            ],
        },
        {
            headline: "Paper & printing",
            // TODO: Describe the actual printing process and paper
            paragraphs: [
                "Prints are made as archival pigment prints on fine art paper, which keeps the colors stable for decades.",
            ],
        },
        {
            headline: "Framing",
            // TODO: Confirm whether framing is offered
            paragraphs: [
                "Prints are shipped unframed. Framing is available on request, just mention it in your message.",
            ],
        },
        {
            headline: "Shipping",
            // TODO: Confirm packaging, insurance and destinations
            paragraphs: [
                "Shipping costs depend on the size and the destination and are part of my offer. Prints are packed carefully and shipped insured with tracking.",
            ],
        },
        {
            headline: "Prices",
            // TODO: Add the note on § 19 UStG once registered as a small business,
            // and the full cancellation policy for consumers
            paragraphs: [
                "All prices are final prices in euros, plus shipping. Consumers have a 14-day right of withdrawal. The cancellation policy is sent along with every offer.",
            ],
        },
    ],
    // TODO: Replace the placeholders with a complete privacy policy (e.g. from a generator)
    privacy: [
        {
            headline: "1. Verantwortlicher",
            paragraphs: [
                <>
                    Julian Schievelkamp
                    <br />
                    Zollstocksweg 1
                    <br />
                    50969 Köln
                    <br />
                    <Link
                        href="mailto:mail@julianschievelkamp.com"
                        target="_blank"
                    >
                        mail@julianschievelkamp.com
                    </Link>
                </>,
            ],
        },
        {
            headline: "2. Hosting",
            paragraphs: [
                "Platzhalter: Angaben zum Hosting der Website und zu den Server-Logfiles.",
            ],
        },
        {
            headline: "3. Anfragen zu Drucken",
            paragraphs: [
                "Platzhalter: Angaben zum Anfrageformular und zum eingesetzten Formular-Dienst, zu Zweck, Rechtsgrundlage und Speicherdauer.",
            ],
        },
        {
            headline: "4. Ihre Rechte",
            paragraphs: [
                "Platzhalter: Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Beschwerderecht bei einer Aufsichtsbehörde.",
            ],
        },
    ],
    impressum: [
        {
            headline: "Angaben gemäß § 5 DDG",
            paragraphs: [
                <>
                    Julian Schievelkamp
                    <br />
                    Zollstocksweg 1
                    <br />
                    50969 Köln
                </>,
                <>
                    <Link href="tel:+4915679602835">+49 156 796 028 35</Link>
                    <br />
                    <Link
                        href="mailto:mail@julianschievelkamp.com"
                        target="_blank"
                    >
                        mail@julianschievelkamp.com
                    </Link>
                </>,
            ],
        },
    ],
};
