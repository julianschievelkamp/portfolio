import Badge1 from "assets/img/badge1.png";
import Badge2 from "assets/img/badge2.jpg";
import Badge3 from "assets/img/badge3.png";
import SelfPortrait from "assets/img/self_portrait.jpg";
import Link from "elements/components/Link/Link";
// import { contactEmail, pages } from "./siteData";
import { contactEmail } from "./siteData";

export const printFacts = [
    "Limited edition per size",
    "Signed & numbered",
    "Certificate of authenticity",
    "Archival pigment print",
];

const contactDetails = [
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
        <Link href={`mailto:${contactEmail}`} target="_blank">
            {contactEmail}
        </Link>
    </>,
];

const germanVersionHint = (
    <span lang="de">
        Eine deutsche Fassung finden Sie weiter unten auf dieser Seite.
    </span>
);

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
            paragraphs: [
                <>
                    Julian Schievelkamp (b. 1994) makes images of things that
                    don't quite exist. Based in Cologne, he moves freely between
                    analog film and the computer, and his favourite part is
                    where the two run into each other. That's where a photograph
                    picks up something no camera could have seen, and something
                    built on a screen starts to feel as if it had really been
                    there.
                </>,
                <>
                    His work keeps returning to moments that are hard to
                    photograph: when the senses blur into one another, when a
                    sound has a colour, a memory has a texture, and everything
                    you perceive folds into a single picture. Many of his images
                    begin with synaesthetic and psychedelic experiences, and try
                    to hold on to those moments just long enough to look at
                    them.
                </>,
                <>
                    Along the way the work has found an audience. It won Gold at
                    the Prix de la Photographie Paris in 2017 and earned him the
                    title <i>Fine Art Photographer of the Year</i> at the 5th
                    Fine Art Photography Awards in 2019. It has been shown in
                    London, Berlin and Cologne.
                    {/* TODO after deployment */}
                    {/* London, Berlin and Cologne, and in more than 100
                    YellowKorner galleries around the world. */}
                </>,
                <i>
                    If one of his images stays with you, signed and limited fine
                    art prints will be available soon.{" "}
                    {/* TODO after deployment */}
                    {/* <Link href={pages.prints.path} target="_blank">
                        fine art prints
                    </Link>{" "}
                    are available in various sizes. */}
                    For collaborations, exhibitions or just to say hello, reach
                    out via{" "}
                    <Link href={`mailto:${contactEmail}`} target="_blank">
                        email
                    </Link>{" "}
                    or{" "}
                    <Link
                        href="https://www.instagram.com/julianschievelkamp/"
                        target="_blank"
                    >
                        Instagram
                    </Link>
                    .
                </i>,
            ],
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
                            // TODO after deployment
                            // <>
                            //     Singulart
                            //     <br />
                            //     <span>Limited Edition Prints</span>
                            // </>,
                            // <>
                            //     YellowKorner
                            //     <br />
                            //     <span>Limited Edition Prints</span>
                            // </>,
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
                        // TODO after deployment
                        // [
                        //     <>
                        //         ProfiFoto Scholarship
                        //         <br />
                        //         <span>Fotoakademie-Koeln</span>
                        //     </>,
                        //     <>Canon Sponsoring Award</>,
                        //     <>PIC Förderpreis Selected 2018</>,
                        // ],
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
    prints: {
        en: [
            {
                headline: "Fine Art Prints",
                paragraphs: [
                    germanVersionHint,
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
                    "Once you confirm, you receive an invoice, payable by bank transfer or PayPal. Your print is produced after payment.",
                    "Your print is signed, numbered and shipped together with its certificate.",
                ],
            },
            {
                headline: "Limited editions",
                paragraphs: [
                    "Every size of an artwork is printed in its own limited edition, with no more than 30 prints of an artwork across all sizes. Once an edition is sold out, that size will never be printed again. The edition size is shown with each size when you request a print.",
                ],
            },
            {
                headline: "Paper & printing",
                paragraphs: [
                    "Every print is made by a professional fine art lab as an archival pigment print on Hahnemühle Photo Rag, 308 g/m².",
                    "This matte fine art paper is made from 100% cotton and is free of acid and lignin. Its soft, velvety surface renders fine details and subtle tones without glare. Together with pigment inks, it keeps the print stable for decades.",
                ],
            },
            {
                headline: "Framing",
                paragraphs: [
                    "Prints are shipped unframed by default. On request, I frame them by hand in a black, white or oak-effect frame, with or without a mat. Framed prints are glazed with acrylic glass, which is light and shatterproof and therefore safe to ship.",
                    "Framing is available for the small and medium sizes. The largest size is shipped unframed only. Just mention your preferred frame in the message of your request, and I'll include it in my offer.",
                ],
            },
            {
                headline: "Shipping",
                paragraphs: [
                    "I ship within Germany as standard. Delivery to other countries, within the EU and beyond, is available on request. Just mention your country in the message of your request, and I'll check whether I can ship there. Shipping costs depend on the size and the destination and are part of my offer.",
                    "Unframed prints are carefully rolled and shipped in a sturdy tube, framed prints are packed flat and well protected. Every shipment is insured and comes with tracking.",
                    "For deliveries outside the EU, import duties and taxes may apply. They are not included in my offer and are paid by the recipient.",
                ],
            },
            {
                headline: "Prices",
                // TODO: Add the note on § 19 UStG once registered as a small business
                paragraphs: [
                    "All prices are final prices in euros, plus shipping. Consumers have a 14-day right of withdrawal. The cancellation policy is sent along with every offer.",
                ],
            },
        ],
        de: [
            {
                headline: "Fine-Art-Drucke",
                paragraphs: [
                    "Ausgewählte Werke sind als limitierte Fine-Art-Drucke erhältlich. Jeder Druck wird auf Bestellung gefertigt, von Hand signiert und nummeriert und mit einem Echtheitszertifikat geliefert.",
                ],
                items: [
                    "Limitierte Auflage pro Größe",
                    "Signiert & nummeriert",
                    "Echtheitszertifikat",
                    "Archivfester Pigmentdruck",
                ],
            },
            {
                headline: "So funktioniert es",
                ordered: true,
                items: [
                    "Öffnen Sie ein Werk im Portfolio und wählen Sie „print from …“ unter dem Titel.",
                    "Wählen Sie eine Größe und senden Sie Ihre Anfrage ab. Sie ist noch keine Bestellung und kostet nichts.",
                    "Ich antworte Ihnen per E-Mail mit Verfügbarkeit, Versandkosten und Lieferzeit.",
                    "Nach Ihrer Zusage erhalten Sie eine Rechnung, zahlbar per Überweisung oder PayPal. Ihr Druck wird nach Zahlungseingang gefertigt.",
                    "Ihr Druck wird signiert, nummeriert und zusammen mit seinem Zertifikat verschickt.",
                ],
            },
            {
                headline: "Limitierte Auflagen",
                paragraphs: [
                    "Jede Größe eines Werks wird in einer eigenen limitierten Auflage gedruckt, mit insgesamt höchstens 30 Drucken eines Werks über alle Größen hinweg. Ist eine Auflage ausverkauft, wird diese Größe nie wieder gedruckt. Die Auflagenhöhe wird bei der Anfrage zu jeder Größe angezeigt.",
                ],
            },
            {
                headline: "Papier & Druck",
                paragraphs: [
                    "Jeder Druck wird von einem professionellen Fine-Art-Labor als archivfester Pigmentdruck auf Hahnemühle Photo Rag, 308 g/m², gefertigt.",
                    "Dieses matte Fine-Art-Papier besteht zu 100 % aus Baumwolle und ist säure- und ligninfrei. Seine weiche, samtige Oberfläche gibt feine Details und zarte Tonwerte ohne störende Reflexionen wieder. Zusammen mit den Pigmenttinten bleibt der Druck so über Jahrzehnte beständig.",
                ],
            },
            {
                headline: "Rahmung",
                paragraphs: [
                    "Drucke werden standardmäßig ungerahmt verschickt. Auf Wunsch rahme ich sie von Hand in einem Rahmen in Schwarz, Weiß oder Eichenoptik, mit oder ohne Passepartout. Gerahmte Drucke werden mit Acrylglas verglast, das leicht und bruchsicher ist und sich daher gut für den Versand eignet.",
                    "Eine Rahmung ist für die kleine und die mittlere Größe möglich. Die größte Größe wird nur ungerahmt verschickt. Nennen Sie Ihren Wunschrahmen einfach in der Nachricht Ihrer Anfrage, dann berücksichtige ich ihn in meinem Angebot.",
                ],
            },
            {
                headline: "Versand",
                paragraphs: [
                    "Standardmäßig versende ich innerhalb Deutschlands. Eine Lieferung in andere Länder, innerhalb und außerhalb der EU, ist auf Anfrage möglich. Nennen Sie Ihr Land einfach in der Nachricht Ihrer Anfrage, dann prüfe ich, ob ich dorthin versenden kann. Die Versandkosten hängen von Größe und Zielort ab und sind Teil meines Angebots.",
                    "Ungerahmte Drucke werden sorgfältig gerollt und in einer stabilen Versandröhre verschickt, gerahmte Drucke flach und gut geschützt verpackt. Jede Sendung ist versichert und mit Sendungsverfolgung unterwegs.",
                    "Bei Lieferungen außerhalb der EU können Einfuhrzölle und Steuern anfallen. Sie sind nicht in meinem Angebot enthalten und werden vom Empfänger getragen.",
                ],
            },
            {
                headline: "Preise",
                // TODO: Add the note on § 19 UStG once registered as a small business
                paragraphs: [
                    "Alle Preise sind Endpreise in Euro, zuzüglich Versand. Verbraucher haben ein 14-tägiges Widerrufsrecht. Die Widerrufsbelehrung wird mit jedem Angebot mitgeschickt.",
                ],
            },
        ],
    },
    privacy: {
        en: [
            {
                headline: "Privacy Policy",
                paragraphs: [
                    germanVersionHint,
                    "This is an English translation of the German privacy policy further down this page. In case of any discrepancy, the German version prevails.",
                ],
            },
            {
                headline: "1. Controller",
                paragraphs: [
                    "The controller responsible for the processing of personal data on this website is:",
                    ...contactDetails,
                ],
            },
            {
                headline: "2. Overview",
                paragraphs: [
                    "This website is a portfolio. It sets no cookies, uses no analytics or tracking services and embeds no content from third-party providers. Fonts, images and videos are loaded from this website's server.",
                    "Personal data is only processed when you visit the website (section 3), request a print (section 4) or send me an email (section 5).",
                ],
            },
            {
                headline: "3. Hosting",
                paragraphs: [
                    "This website is hosted on GitHub Pages, a service of GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.",
                    "When you visit the website, GitHub processes technically necessary data in order to deliver the pages and to protect the service against abuse. This includes your IP address, the date and time of access, the requested page, the previously visited page and information about your browser and operating system.",
                    "The legal basis is Art. 6(1)(f) GDPR. My legitimate interest lies in providing the website securely and reliably.",
                    <>
                        In the process, data may be transferred to the USA.
                        GitHub is certified under the EU-U.S. Data Privacy
                        Framework, for which an adequacy decision of the
                        European Commission exists (Art. 45 GDPR). For more
                        information, see the{" "}
                        <Link
                            href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
                            target="_blank"
                        >
                            privacy statement of GitHub
                        </Link>
                        .
                    </>,
                ],
            },
            {
                headline: "4. Print requests",
                paragraphs: [
                    "When you request a print via the form, I process your name, your email address, the artwork, the selected size and, if provided, your message. I use this data solely to answer your request and to handle a possible purchase.",
                    "The legal basis is Art. 6(1)(b) GDPR, as the request serves to prepare a contract. Your name and email address are required so that I can reply to you.",
                    "For the form I use the service Forminit by UXPLUS LTD, 86–90 Paul Street, London EC2A 4NE, United Kingdom. On my behalf, Forminit stores your request on servers of Amazon Web Services in Ireland and notifies me by email. A data processing agreement pursuant to Art. 28 GDPR is in place with Forminit.",
                    "In addition, Forminit records technical data with every request: the time, your IP address and the approximate location derived from it, device type, operating system, browser and the page from which the form was sent. This data also serves to detect spam. The legal basis for this is Art. 6(1)(f) GDPR. My legitimate interest lies in protection against abusive requests.",
                    <>
                        An adequacy decision of the European Commission exists
                        for the United Kingdom (Art. 45 GDPR). For more
                        information, see the{" "}
                        <Link
                            href="https://forminit.com/privacy-policy/"
                            target="_blank"
                        >
                            privacy policy of Forminit
                        </Link>
                        .
                    </>,
                    "I delete your request as soon as it has been fully dealt with, but no later than six months after the last message. If a purchase is made, I keep the necessary details for as long as statutory retention obligations require, usually six to ten years.",
                ],
            },
            {
                headline: "5. Contact by email",
                paragraphs: [
                    "When you send me an email, I process your email address, your name if provided, and the content of your message in order to respond to your enquiry. The legal basis is Art. 6(1)(b) GDPR if it concerns a possible contract, otherwise Art. 6(1)(f) GDPR. My legitimate interest lies in being able to answer enquiries.",
                    "I delete your message as soon as your enquiry has been dealt with and no statutory retention obligations apply.",
                ],
            },
            {
                headline: "6. Motion sensor",
                paragraphs: [
                    "On smartphones and tablets, the website may use the motion sensor of your device to move images slightly as you tilt it. Some devices ask for your permission first. The sensor data is processed exclusively on your device and is neither stored nor transmitted.",
                ],
            },
            {
                headline: "7. Your rights",
                paragraphs: [
                    "You have the right of access to your stored data (Art. 15 GDPR), to rectification (Art. 16 GDPR), to erasure (Art. 17 GDPR), to restriction of processing (Art. 18 GDPR) and to data portability (Art. 20 GDPR).",
                    "Where processing is based on Art. 6(1)(f) GDPR, you may object to it at any time on grounds relating to your particular situation (Art. 21 GDPR).",
                    "To exercise these rights, simply contact me by email. You will find the address in section 1.",
                    <>
                        You also have the right to lodge a complaint with a data
                        protection supervisory authority (Art. 77 GDPR). The
                        authority responsible for me is the State Commissioner
                        for Data Protection and Freedom of Information of North
                        Rhine-Westphalia (Landesbeauftragte für Datenschutz und
                        Informationsfreiheit Nordrhein-Westfalen),
                        Kavalleriestraße 2–4, 40213 Düsseldorf, Germany.
                    </>,
                ],
            },
            {
                headline: "8. Last updated",
                paragraphs: ["December 2026"],
            },
        ],
        de: [
            {
                headline: "Datenschutzerklärung",
                paragraphs: [
                    "Deutsche Fassung. Bei Abweichungen zur englischen Übersetzung ist diese Fassung maßgeblich.",
                ],
            },
            {
                headline: "1. Verantwortlicher",
                paragraphs: [
                    "Verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Website ist:",
                    ...contactDetails,
                ],
            },
            {
                headline: "2. Überblick",
                paragraphs: [
                    "Diese Website ist ein Portfolio. Sie setzt keine Cookies, nutzt keine Analyse- oder Tracking-Dienste und bindet keine Inhalte fremder Anbieter ein. Schriften, Bilder und Videos werden vom Server dieser Website geladen.",
                    "Personenbezogene Daten werden nur verarbeitet, wenn Sie die Website aufrufen (Abschnitt 3), einen Druck anfragen (Abschnitt 4) oder mir eine E-Mail schreiben (Abschnitt 5).",
                ],
            },
            {
                headline: "3. Hosting",
                paragraphs: [
                    "Diese Website wird bei GitHub Pages gehostet, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.",
                    "Beim Aufruf der Website verarbeitet GitHub technisch notwendige Daten, um die Seiten auszuliefern und den Dienst vor Missbrauch zu schützen. Dazu gehören Ihre IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene Seite, die zuvor besuchte Seite sowie Angaben zu Browser und Betriebssystem.",
                    "Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt in einer sicheren und zuverlässigen Bereitstellung der Website.",
                    <>
                        Dabei können Daten in die USA übermittelt werden. GitHub
                        ist nach dem EU-U.S. Data Privacy Framework
                        zertifiziert, für das ein Angemessenheitsbeschluss der
                        EU-Kommission besteht (Art. 45 DSGVO). Weitere
                        Informationen finden Sie in der{" "}
                        <Link
                            href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement"
                            target="_blank"
                        >
                            Datenschutzerklärung von GitHub
                        </Link>
                        .
                    </>,
                ],
            },
            {
                headline: "4. Anfragen zu Drucken",
                paragraphs: [
                    "Wenn Sie über das Formular einen Druck anfragen, verarbeite ich Ihren Namen, Ihre E-Mail-Adresse, das Werk, die gewählte Größe und, falls angegeben, Ihre Nachricht. Ich nutze diese Daten ausschließlich, um Ihre Anfrage zu beantworten und einen möglichen Kauf abzuwickeln.",
                    "Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, da die Anfrage der Anbahnung eines Vertrags dient. Name und E-Mail-Adresse sind erforderlich, damit ich Ihnen antworten kann.",
                    "Für das Formular nutze ich den Dienst Forminit der UXPLUS LTD, 86–90 Paul Street, London EC2A 4NE, Vereinigtes Königreich. Forminit speichert Ihre Anfrage in meinem Auftrag auf Servern von Amazon Web Services in Irland und benachrichtigt mich per E-Mail. Mit Forminit besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.",
                    "Zusätzlich erfasst Forminit zu jeder Anfrage technische Daten: den Zeitpunkt, Ihre IP-Adresse und die daraus abgeleitete ungefähre Herkunft, Gerätetyp, Betriebssystem, Browser und die Seite, von der das Formular gesendet wurde. Diese Daten dienen auch dazu, Spam zu erkennen. Rechtsgrundlage dafür ist Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im Schutz vor missbräuchlichen Anfragen.",
                    <>
                        Für das Vereinigte Königreich besteht ein
                        Angemessenheitsbeschluss der EU-Kommission (Art. 45
                        DSGVO). Weitere Informationen finden Sie in der{" "}
                        <Link
                            href="https://forminit.com/privacy-policy/"
                            target="_blank"
                        >
                            Datenschutzerklärung von Forminit
                        </Link>
                        .
                    </>,
                    "Ich lösche Ihre Anfrage, sobald sie abschließend bearbeitet ist, spätestens jedoch sechs Monate nach der letzten Nachricht. Kommt ein Kauf zustande, bewahre ich die dafür nötigen Angaben so lange auf, wie gesetzliche Aufbewahrungspflichten es verlangen, in der Regel sechs bis zehn Jahre.",
                ],
            },
            {
                headline: "5. Kontakt per E-Mail",
                paragraphs: [
                    "Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre E-Mail-Adresse, Ihren Namen, falls angegeben, und den Inhalt Ihrer Nachricht, um Ihr Anliegen zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn es um einen möglichen Vertrag geht, sonst Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt darin, Anfragen beantworten zu können.",
                    "Ich lösche Ihre Nachricht, sobald Ihr Anliegen erledigt ist und keine gesetzlichen Aufbewahrungspflichten bestehen.",
                ],
            },
            {
                headline: "6. Bewegungssensor",
                paragraphs: [
                    "Auf Smartphones und Tablets kann die Website den Bewegungssensor Ihres Geräts nutzen, um Bilder beim Neigen leicht zu bewegen. Manche Geräte fragen Sie vorher um Erlaubnis. Die Sensordaten werden ausschließlich auf Ihrem Gerät verarbeitet und weder gespeichert noch übertragen.",
                ],
            },
            {
                headline: "7. Ihre Rechte",
                paragraphs: [
                    "Sie haben das Recht auf Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO), auf Berichtigung (Art. 16 DSGVO), auf Löschung (Art. 17 DSGVO), auf Einschränkung der Verarbeitung (Art. 18 DSGVO) und auf Datenübertragbarkeit (Art. 20 DSGVO).",
                    "Soweit eine Verarbeitung auf Art. 6 Abs. 1 lit. f DSGVO beruht, können Sie ihr aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).",
                    "Wenden Sie sich dazu einfach per E-Mail an mich. Die Adresse finden Sie in Abschnitt 1.",
                    <>
                        Außerdem können Sie sich bei einer
                        Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO).
                        Für mich zuständig ist die Landesbeauftragte für
                        Datenschutz und Informationsfreiheit
                        Nordrhein-Westfalen, Kavalleriestraße 2–4, 40213
                        Düsseldorf.
                    </>,
                ],
            },
            {
                headline: "8. Stand",
                paragraphs: ["Dezember 2026"],
            },
        ],
    },
    impressum: [
        {
            headline: "Angaben gemäß § 5 DDG",
            paragraphs: contactDetails,
        },
    ],
};
