import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ExternalLink, Play, Youtube } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface YoutubeVideoItem {
    title: string;
    url: string;
    category: string;
}
interface YoutubeShowcaseProps {
    channelUrl?: string;
    videos?: YoutubeVideoItem[];
}

function extractYoutubeId(url: string): string | null {
    try {
        const parsed = new URL(url);
        if (!['https:', 'http:'].includes(parsed.protocol)) return null;
        const host = parsed.hostname.toLowerCase();
        let id: string | null = null;
        if (host === 'youtu.be') id = parsed.pathname.split('/')[1];
        else if (
            ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(
                host,
            )
        ) {
            const parts = parsed.pathname.split('/');
            id = ['shorts', 'embed', 'live'].includes(parts[1]) ? parts[2] : parsed.searchParams.get('v');
        }
        return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    } catch {
        return null;
    }
}

function VideoThumbnail({ id }: { id: string }) {
    const [failed, setFailed] = useState(false);
    return failed ? (
        <div className="bg-muted text-muted-foreground flex size-full items-center justify-center">
            <Youtube className="size-12" aria-hidden="true" />
        </div>
    ) : (
        <img
            src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
            alt=""
            width={480}
            height={360}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="size-full object-cover"
        />
    );
}

export function YoutubeShowcase({ channelUrl, videos = [] }: YoutubeShowcaseProps) {
    const [activeVideo, setActiveVideo] = useState<(YoutubeVideoItem & { videoId: string }) | null>(null);
    const [api, setApi] = useState<CarouselApi>();
    const [reducedMotion, setReducedMotion] = useState(false);
    const lastTrigger = useRef<HTMLButtonElement | null>(null);
    const validVideos = videos
        .map((v) => ({ ...v, videoId: extractYoutubeId(v.url) }))
        .filter((v): v is YoutubeVideoItem & { videoId: string } => Boolean(v.videoId));
    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            if (event.key === 'ArrowLeft') api?.scrollPrev(reducedMotion);
            else api?.scrollNext(reducedMotion);
        }
    };
    if (!validVideos.length) return null;
    return (
        <section
            id="videos"
            aria-labelledby="videos-heading"
            className="bg-muted text-foreground border-border/60 relative isolate scroll-mt-24 overflow-hidden border-y py-10 font-sans sm:py-20"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        'radial-gradient(ellipse at 100% 0%, color-mix(in oklch, var(--primary) 4%, transparent), transparent 55%), linear-gradient(135deg, color-mix(in oklch, var(--card) 35%, var(--muted)), color-mix(in oklch, var(--border) 25%, var(--muted)))',
                }}
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-5 flex flex-col justify-between gap-4 sm:mb-9 sm:gap-5 lg:flex-row lg:items-end lg:gap-8">
                    <div className="max-w-xl">
                        <p className="text-primary mb-1.5 flex items-center gap-2 text-xs font-extrabold tracking-[0.14em] uppercase sm:mb-2 sm:text-sm">
                            <Youtube className="size-4" aria-hidden="true" />
                            YouTube channel
                        </p>
                        <h2 id="videos-heading" className="text-[1.5rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                            Inside our workshop &amp; fleet
                        </h2>
                        <p className="text-muted-foreground mt-2 text-sm leading-6 sm:mt-3 sm:text-base sm:leading-7">
                            Explore videos and updates from our channel.
                        </p>
                    </div>
                    {channelUrl && (
                        <Button
                            asChild
                            variant="secondary"
                            className="bg-card text-foreground border-border/70 hover:bg-card/80 focus-visible:ring-primary h-11 shrink-0 self-start rounded-xl border px-4 text-xs font-bold shadow-xs sm:h-12 sm:px-5 sm:text-sm lg:self-auto"
                        >
                            <a href={channelUrl} target="_blank" rel="noopener noreferrer">
                                <Youtube className="text-primary size-4" aria-hidden="true" />
                                Visit YouTube channel
                                <ExternalLink className="size-4" aria-hidden="true" />
                            </a>
                        </Button>
                    )}
                </div>
                <Carousel
                    setApi={setApi}
                    opts={{ align: 'start', containScroll: 'trimSnaps', loop: false, duration: reducedMotion ? 0 : 25 }}
                    tabIndex={0}
                    aria-label="Channel videos"
                    onKeyDownCapture={handleKey}
                    className="focus-visible:ring-primary focus-visible:ring-offset-muted rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
                >
                    <CarouselContent className="-my-3 -ml-2.5 items-stretch py-3 sm:-ml-5">
                        {validVideos.map((video, index) => (
                            <CarouselItem
                                key={`${video.videoId}-${index}`}
                                aria-label={`${index + 1} of ${validVideos.length}`}
                                className="flex basis-1/2 pl-2.5 sm:pl-5 md:basis-1/2 xl:basis-1/3"
                            >
                                <button
                                    type="button"
                                    aria-label={`Play ${video.title}`}
                                    onClick={(event) => {
                                        lastTrigger.current = event.currentTarget;
                                        setActiveVideo(video);
                                    }}
                                    className="group bg-card text-foreground border-border/60 hover:border-primary/20 focus-visible:ring-primary flex h-full w-full flex-col overflow-hidden rounded-2xl border text-left shadow-[0_8px_28px_-16px_rgba(15,23,42,0.18)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset motion-reduce:transition-none sm:rounded-3xl"
                                >
                                    <span className="bg-muted relative block aspect-video w-full overflow-hidden">
                                        <VideoThumbnail key={video.videoId} id={video.videoId} />
                                        <span className="bg-card/95 text-foreground absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-bold sm:top-3 sm:left-3 sm:px-3 sm:py-1 sm:text-xs">
                                            {video.category}
                                        </span>
                                        <span className="absolute inset-0 flex items-center justify-center bg-black/15" aria-hidden="true">
                                            <span className="bg-card text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-9 items-center justify-center rounded-full shadow-sm transition-colors motion-reduce:transition-none sm:size-14">
                                                <Play className="ml-0.5 size-3.5 fill-current sm:size-5" />
                                            </span>
                                        </span>
                                    </span>
                                    <span className="line-clamp-2 block p-3 text-xs leading-[1.35] font-extrabold tracking-tight sm:line-clamp-none sm:p-6 sm:text-base sm:leading-6">
                                        {video.title}
                                    </span>
                                </button>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <div className="mt-4 flex justify-end gap-2 sm:mt-5">
                        <CarouselPrevious
                            aria-label="Previous videos"
                            className="bg-card text-foreground border-border/70 hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary static size-10 translate-y-0 rounded-full border shadow-xs transition-colors disabled:opacity-40 motion-reduce:transition-none sm:size-11"
                        />
                        <CarouselNext
                            aria-label="Next videos"
                            className="bg-card text-foreground border-border/70 hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary static size-10 translate-y-0 rounded-full border shadow-xs transition-colors disabled:opacity-40 motion-reduce:transition-none sm:size-11"
                        />
                    </div>
                </Carousel>
            </div>
            <Dialog open={Boolean(activeVideo)} onOpenChange={(open) => !open && setActiveVideo(null)}>
                <DialogContent
                    className="max-h-[90dvh] overflow-y-auto p-0 sm:max-w-3xl [&>button:last-child]:top-2 [&>button:last-child]:right-2 [&>button:last-child]:flex [&>button:last-child]:size-11 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-xl"
                    onCloseAutoFocus={(event) => {
                        if (lastTrigger.current?.isConnected) {
                            event.preventDefault();
                            lastTrigger.current.focus();
                        }
                    }}
                >
                    {activeVideo && (
                        <div>
                            <DialogHeader className="px-5 pt-5 pr-14 pb-4">
                                <DialogTitle className="text-base leading-6 font-bold">{activeVideo.title}</DialogTitle>
                                <DialogDescription className="sr-only">YouTube video player</DialogDescription>
                            </DialogHeader>
                            <div className="aspect-video w-full bg-black">
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1`}
                                    title={activeVideo.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="size-full border-0"
                                />
                            </div>
                            <a
                                href={activeVideo.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary focus-visible:ring-ring m-3 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold outline-none hover:underline focus-visible:ring-2"
                            >
                                Open on YouTube
                                <ExternalLink className="size-4" aria-hidden="true" />
                            </a>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </section>
    );
}
