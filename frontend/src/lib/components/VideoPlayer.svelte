<script lang="ts">
    import 'vidstack/player/styles/default/theme.css';
    import 'vidstack/player/styles/default/layouts/video.css';
    import 'vidstack/player';
    import 'vidstack/player/ui';
    import 'vidstack/player/layouts/default';

    let { src, title } = $props<{
        src: string;
        title: string;
    }>();

    let player: any;
</script>

<media-player
    bind:this={player}
    title={title}
    src={src}
    crossOrigin="anonymous"
    class="lms-player"
>
    <media-provider></media-provider>
    <media-video-layout></media-video-layout>
</media-player>

<style>
    .lms-player {
        width: 100%;
        border-radius: var(--radius-card);
        overflow: hidden;
        box-shadow: var(--shadow-whisper);
        background-color: var(--charcoal-ink);
        border: 1px solid var(--whisper-border);
    }
</style>
