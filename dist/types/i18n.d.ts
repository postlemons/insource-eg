export interface LocalizedNavLink {
    key: 'home' | 'services' | 'industries' | 'pricing' | 'company' | 'blog' | 'contact';
    text: string;
    href: string;
}
export interface ShowcasePillarItem {
    number: string;
    title: string;
    badge: string;
    description: string;
    statVal: string;
    statLabel: string;
    statVal2: string;
    statLabel2: string;
    href: string;
    leftImg: string;
    leftAlt: string;
    rightImg: string;
    rightAlt: string;
}
export interface MegaMenuSpotlight {
    href: string;
    image: string;
    imageAlt: string;
    eyebrow: string;
    title: string;
}
export interface UiDictionary {
    head: {
        skipToContent: string;
        siteName: string;
    };
    navbar: {
        ariaLabel: string;
        homeAria: string;
        logoAlt: string;
        links: LocalizedNavLink[];
        megaNavItems: Array<{
            key: 'services' | 'industries' | 'pricing' | 'company';
            text: string;
            href: string;
            megaId: 'services' | 'industries' | 'pricing' | 'implementation';
        }>;
        blogLink: {
            text: string;
            href: string;
        };
        contactCta: string;
        themeSwitchTitle: string;
        themeSwitchAria: string;
        langToggleLabel: string;
        langToggleAria: string;
        mobileMenuOpenAria: string;
        mobileMenuCloseAria: string;
        mobileSectionLabel: string;
        mobileCtaEyebrow: string;
        mobileCtaText: string;
        mobileCtaButton: string;
    };
    megaMenu: {
        services: {
            cols: Array<{
                title: string;
                items: Array<{
                    title: string;
                    href: string;
                    iconKey: string;
                }>;
            }>;
        };
        industries: {
            cols: Array<{
                title: string;
                items: Array<{
                    title: string;
                    href: string;
                }>;
            }>;
            viewAllLabel: string;
            spotlight: MegaMenuSpotlight;
        };
        pricing: {
            tierColTitle: string;
            tiers: Array<{
                badge: string;
                title: string;
                subtitle: string;
                href: string;
                featured?: boolean;
                dark?: boolean;
            }>;
            includedTitle: string;
            includedItems: string[];
            customTitle: string;
            customBody: string;
            customCta: string;
            spotlight: MegaMenuSpotlight;
        };
        company: {
            aboutTitle: string;
            aboutItems: Array<{
                num: string;
                title: string;
                subtitle: string;
                href: string;
                accent?: boolean;
            }>;
            roadmapTitle: string;
            roadmapItems: Array<{
                num: string;
                title: string;
                subtitle: string;
                href: string;
                dark?: boolean;
            }>;
            spotlight: MegaMenuSpotlight;
        };
    };
    hero: {
        pageTitle: string;
        eyebrow: string;
        headline: string;
        description: string;
        primaryCtaText: string;
        primaryCtaHref: string;
        secondaryCtaText: string;
        secondaryCtaHref: string;
        imageSrc: string;
        imageAlt: string;
        videoSrc?: string;
        scrollAria: string;
        scrollLabel: string;
    };
    metrics: {
        items: Array<{
            value: number;
            suffix: string;
            rawValue: string;
            label: string;
            indexTag: string;
        }>;
    };
    pillars: {
        eyebrow: string;
        headline: string;
        description: string;
        drawerLabel: string;
        slideCounterSep: string;
        prevAria: string;
        nextAria: string;
        tablistAria: string;
        ctaText: string;
        ctaHref: string;
        items: ShowcasePillarItem[];
    };
    industries: {
        eyebrow: string;
        headline: string;
        description: string;
        showMore: string;
        showLess: string;
        exploreCta: string;
        allCtaText: string;
        allCtaHref: string;
        hubTitle: string;
        hubHeroHeadline: string;
        hubHeroDescription: string;
        hubHeroImage: string;
        hubHeroImageAlt: string;
        hubPrimaryCta: string;
        hubSecondaryCta: string;
        hubIntroHeading: string;
        hubHeroStats: Array<{
            value: string;
            label: string;
        }>;
        items: Array<{
            slug: string;
            title: string;
            subtitleTag: string;
            description: string;
            badge: string;
            nodeLabel: string;
        }>;
    };
    sla: {
        eyebrow: string;
        headline: string;
        description: string;
        negativeTitle: string;
        negativeItems: string[];
        positiveTitle: string;
        positiveItems: string[];
    };
    leadGen: {
        pageTitle: string;
        eyebrow: string;
        headline: string;
        description: string;
        ctaText: string;
        bottomHeadline: string;
        stages: Array<{
            number: string;
            title: string;
            description: string;
        }>;
    };
    roadmap: {
        headline: string;
        description: string;
        ctaText: string;
        phases: Array<{
            number: string;
            phaseLabel: string;
            title: string;
            description: string;
        }>;
    };
    company: {
        sectionHeadline: string;
        sectionDescription: string;
        card1: {
            badge: string;
            headline: string;
            description: string;
            stats: Array<{
                value: string;
                label: string;
            }>;
            imageAlts: [string, string, string];
        };
        card2: {
            badge: string;
            headline: string;
            description: string;
            stats: Array<{
                value: string;
                label: string;
            }>;
            imageAlts: [string, string, string];
        };
        card3: {
            number: string;
            headline: string;
            description: string;
            stats: Array<{
                value: string;
                label: string;
            }>;
            primaryCta: string;
            secondaryCta: string;
            commitments: Array<{
                title: string;
                description: string;
            }>;
        };
    };
    services: {
        hubTitle: string;
        hubHeroHeadline: string;
        hubHeroDescription: string;
        hubHeroImage: string;
        hubHeroImageAlt: string;
        hubPrimaryCta: string;
        hubSecondaryCta: string;
        hubIntroHeading: string;
        exploreCta: string;
        hubHeroStats: Array<{
            value: string;
            label: string;
        }>;
        items: Array<{
            slug: string;
            title: string;
            description: string;
        }>;
    };
    pricing: {
        pageTitle: string;
        heroEyebrow: string;
        heroHeadline: string;
        heroDescription: string;
        heroCtaText: string;
        sectionHeadline: string;
        sectionDescription: string;
        popularBadge: string;
        period: string;
        ctaText: string;
        bottomHeadline: string;
        tiers: Array<{
            number: string;
            name: string;
            price: string;
            period: string;
            quota: string;
            features: string[];
            recommended: boolean;
            ctaText: string;
            ctaHref: string;
        }>;
    };
    contact: {
        pageTitle: string;
        briefingBadge: string;
        headline: string;
        description: string;
        emailCardLabel: string;
        phoneCardLabel: string;
        hqCardLabel: string;
        email: string;
        phone: string;
        address: string;
        regionBadge: string;
        backLabel: string;
        formEyebrow: string;
        formHeadline: string;
        slaBadge: string;
        confirmBadge: string;
        confirmHeadline: string;
        confirmGreeting: string;
        confirmBody: string;
        fields: {
            fullNameLabel: string;
            fullNamePlaceholder: string;
            emailLabel: string;
            emailPlaceholder: string;
            companyLabel: string;
            companyPlaceholder: string;
            phoneLabel: string;
            phonePlaceholder: string;
            focusAreaLabel: string;
            monthlyVolumeLabel: string;
            messageLabel: string;
            messagePlaceholder: string;
        };
        serviceGroupLabel: string;
        industryGroupLabel: string;
        volumeOptions: string[];
        ndaNote: string;
        submitText: string;
        submittingText: string;
        errorText: string;
        validationErrorText: string;
    };
    blog: {
        pageTitle: string;
        eyebrow: string;
        headline: string;
        description: string;
        searchPlaceholder: string;
        searchButton: string;
        allCategories: string;
        readMore: string;
        minRead: string;
        backToBlog: string;
        relatedTitle: string;
        emptyTitle: string;
        emptyBody: string;
        publishedLabel: string;
        authorLabel: string;
        latestSectionEyebrow: string;
        latestSectionHeadline: string;
        latestSectionCta: string;
    };
    detail: {
        servicesCategoryLabel: string;
        industriesCategoryLabel: string;
        allServicesLabel: string;
        allIndustriesLabel: string;
        heroStats: Array<{
            value: string;
            label: string;
        }>;
        frictionIndexLabel: string;
        frictionSublabel: string;
        solutionIndexLabel: string;
        solutionPills: [string[], string[], string[], string[]];
        methodIndexLabel: string;
        sequenceSuffix: string;
        stepPrefix: string;
        checkpointPrefix: string;
        whyIndexLabel: string;
        proofPrefix: string;
        slaGuaranteedBadge: string;
        actionPlanBadge: string;
        relatedServicesTitle: string;
        relatedIndustriesTitle: string;
        viewAllLabel: string;
        notFoundServiceTitle: string;
        notFoundIndustryTitle: string;
    };
    error404: {
        pageTitle: string;
        codeBadge: string;
        headline: string;
        description: string;
        requestedPathLabel: string;
        homeCta: string;
        servicesCta: string;
        quickLinksHeading: string;
        ticketLabel: string;
        holdTimerLabel: string;
        userLabel: string;
        agentLabel: string;
        userPromptPrefix: string;
        userPromptFallback: string;
        agentReply1: string;
        agentReply2: string;
        escalateCta: string;
        resetCta: string;
        holdMusicPlay: string;
        holdMusicStop: string;
        holdMusicPlayingNote: string;
        nextTrackLabel: string;
        escalations: Array<{
            prompt: string;
            sender: string;
            text: string;
        }>;
    };
    error503: {
        pageTitle: string;
        codeBadge: string;
        headline: string;
        description: string;
        statusNote: string;
        retryCta: string;
        homeCta: string;
        directReachHeading: string;
    };
    footer: {
        ctaHeadline: string;
        ctaDescription: string;
        ctaButtonText: string;
        ctaImageSrc: string;
        ctaImageAlt: string;
        reachLabel: string;
        hqLabel: string;
        emailLabel: string;
        phoneLabel: string;
        address: string;
        email: string;
        phone: string;
        copyright: string;
        tagline: string;
        navLinks: Array<{
            text: string;
            href: string;
        }>;
    };
}
export interface LocalizedSeoEntry {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
}
//# sourceMappingURL=i18n.d.ts.map