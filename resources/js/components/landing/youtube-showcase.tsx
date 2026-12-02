import { ExternalLink, Play, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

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
    if (!url) return null;
    try {
        const parsed = new URL(url);
        if (parsed.hostname.includes('youtu.be')) {
            return parsed.pathname.replace('/', '').split('/')[0] || null;
        }
        if (parsed.pathname.includes('/shorts/')) {
            return parsed.pathname.split('/shorts/')[1]?.split('/')[0] || null;
        }
        if (parsed.pathname.includes('/embed/')) {
            return parsed.pathname.split('/embed/')[1]?.split('/')[0] || null;
        }
        return parsed.searchParams.get('v');
    } catch {
        return null;
    }
}

export function YoutubeShowcase({ channelUrl, videos = [] }: YoutubeShowcaseProps) {
    const [activeVideo, setActiveVideo] = useState<{ title: string; url: string; videoId: string } | null>(null);
    const [carouselApi, setCarouselApi] = useState<CarouselApi>();
    const [isPaused, setIsPaused] = useState(false);

    const validVideos = videos
        .map((v) => ({ ...v, videoId: extractYoutubeId(v.url) }))
        .filter((v): v is YoutubeVideoItem & { videoId: string } => Boolean(v.videoId));

    useEffect(() => {
        if (!carouselApi || isPaused || Boolean(activeVideo) || validVideos.length <= 1) {
            return;
        }

        const timer = window.setInterval(() => {
            if (carouselApi.canScrollNext()) {
                carouselApi.scrollNext();
            } else {
                carouselApi.scrollTo(0);
            }
        }, 4200);

        return () => window.clearInterval(timer);
    }, [carouselApi, isPaused, activeVideo, validVideos.length]);

    if (validVideos.length === 0) return null;

    return (
        <section id="videos" className="text-foreground border-border/70 relative overflow-hidden border-b py-16 font-sans sm:py-24">
            {/* Soft Overall Primary-Tinted Gradient */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 4%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 82% 20%, color-mix(in oklch, var(--primary) 6%, transparent) 0%, transparent 45%), radial-gradient(circle at 18% 85%, color-mix(in oklch, var(--primary) 5%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                {/* Minimal World-Class Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-1.5 text-left">
                        <span className="text-primary inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase">
                            <Youtube className="h-3.5 w-3.5" />
                            YouTube Channel
                        </span>
                        <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                            Inside Our Workshop &amp; Fleet
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Watch real vehicle restorations, engine diagnostics, and fleet walkthroughs.
                        </p>
                    </div>

                    {channelUrl && (
                        <Button
                            asChild
                            size="sm"
                            className="bg-card/95 text-foreground hover:bg-red-600 hover:text-white h-9.5 self-start rounded-full border-0 px-4.5 text-xs font-semibold shadow-[0_6px_18px_-6px_rgba(0,0,0,0.12)] backdrop-blur-md transition-all duration-300 sm:self-auto"
                        >
                            <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="gap-2">
                                <Youtube className="h-4 w-4 text-red-600 transition-colors group-hover:text-white" />
                                <span>Visit YouTube Channel</span>
                                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                            </a>
                        </Button>
                    )}
                </div>

                {/* Full-Width Aligned Autoplay Video Carousel */}
                <div
                    className="relative"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <Carousel
                        setApi={setCarouselApi}
                        opts={{
                            align: 'start',
                            loop: validVideos.length > 3,
                        }}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-5 items-stretch py-3">
                            {validVideos.map((video, idx) => (
                                <CarouselItem
                                    key={idx}
                                    className="flex basis-full pl-5 text-left md:basis-1/2 lg:basis-1/3"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setActiveVideo({ title: video.title, url: video.url, videoId: video.videoId })}
                                        className="group flex w-full cursor-pointer text-left"
                                    >
                                        <Card className="bg-card/95 border-border/65 flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border shadow-[0_8px_24px_-12px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/35 group-hover:shadow-[0_20px_42px_-14px_color-mix(in_oklch,var(--primary)_18%,transparent),0_8px_18px_-8px_rgba(0,0,0,0.08)]">
                                            <div className="bg-muted relative aspect-video overflow-hidden">
                                                <img
                                                    src={`https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                                                    alt={video.title}
                                                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                                                />
                                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent transition-opacity duration-300 group-hover:opacity-90" />

                                                <div className="absolute top-3 left-3">
                                                    <Badge className="bg-background/90 text-foreground border-0 px-2.5 py-0.5 text-[10.5px] font-semibold shadow-md backdrop-blur-md">
                                                        {video.category}
                                                    </Badge>
                                                </div>

                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <span className="flex h-13 w-13 items-center justify-center rounded-full bg-white/95 text-primary shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:bg-red-600 group-hover:text-white">
                                                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="p-5">
                                                <h3 className="text-foreground group-hover:text-primary line-clamp-2 text-[15.5px] leading-snug font-bold tracking-tight transition-colors">
                                                    {video.title}
                                                </h3>
                                            </div>
                                        </Card>
                                    </button>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground -left-4 hidden cursor-pointer shadow-md sm:flex xl:-left-5" />
                        <CarouselNext className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground -right-4 hidden cursor-pointer shadow-md sm:flex xl:-right-5" />
                    </Carousel>
                </div>
            </div>

            {/* Cinema Video Player Modal */}
            <Dialog open={Boolean(activeVideo)} onOpenChange={(open) => !open && setActiveVideo(null)}>
                <DialogContent className="overflow-hidden p-0 sm:max-w-3xl">
                    {activeVideo && (
                        <div>
                            <DialogHeader className="flex flex-row items-center justify-between gap-3 px-5 py-3.5 pr-12">
                                <DialogTitle className="line-clamp-1 text-base font-bold">{activeVideo.title}</DialogTitle>
                                <a
                                    href={activeVideo.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary inline-flex shrink-0 items-center gap-1 text-xs font-semibold hover:underline"
                                >
                                    <span>Open on YouTube</span>
                                    <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            </DialogHeader>
                            <div className="aspect-video w-full bg-black">
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1`}
                                    title={activeVideo.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="h-full w-full border-0"
                                />
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </section>
    );
}
