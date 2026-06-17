<script lang="ts">
    import { page } from '$app/stores';
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { PUBLIC_API_URL, PUBLIC_API_BASE } from '$env/static/public';
    import VideoPlayer from '$lib/components/VideoPlayer.svelte';

    let moduleId = $derived($page.params.id);
    let mod: any = $state(null);
    let videos: any[] = $state([]);
    let loading = $state(true);
    let error = $state('');

    // Upload state
    let uploadFile: File | null = $state(null);
    let uploadTitle = $state('');
    let uploading = $state(false);
    let uploadStatus = $state('');
    let uploadProgress = $state(0);

    // Player state
    let activeVideo: any = $state(null);

    async function loadModule() {
        try {
            const res = await fetch(`${PUBLIC_API_URL}/modules/${moduleId}`, { credentials: 'include' });
            if (res.status === 401) {
                goto('/login');
                return;
            }
            if (!res.ok) throw new Error('Failed to load module');
            const data = await res.json();
            mod = data.module;
            videos = data.videos || [];
            if (videos.length > 0) activeVideo = videos[0];
        } catch (e) {
            error = 'Could not load module data.';
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        loadModule();
    });

    async function handleUpload(e: Event) {
        e.preventDefault();
        if (!uploadFile || !uploadTitle) return;
        
        uploading = true;
        uploadStatus = 'Starting upload...';
        uploadProgress = 0;
        
        const chunkSize = 5 * 1024 * 1024; // 5MB chunks
        const totalChunks = Math.ceil(uploadFile.size / chunkSize);
        const uploadId = crypto.randomUUID();

        try {
            for (let i = 0; i < totalChunks; i++) {
                const start = i * chunkSize;
                const end = Math.min(start + chunkSize, uploadFile.size);
                const chunk = uploadFile.slice(start, end);

                const formData = new FormData();
                formData.append('moduleId', moduleId);
                formData.append('title', uploadTitle);
                formData.append('uploadId', uploadId);
                formData.append('fileName', uploadFile.name);
                formData.append('chunkIndex', i.toString());
                formData.append('totalChunks', totalChunks.toString());
                formData.append('chunk', chunk, 'chunk.bin');

                const res = await fetch(`${PUBLIC_API_URL}/videos/upload-chunk`, {
                    method: 'POST',
                    body: formData,
                    credentials: 'include'
                });

                if (!res.ok) {
                    throw new Error('Upload failed at chunk ' + i);
                }

                uploadProgress = Math.round(((i + 1) / totalChunks) * 100);
                uploadStatus = `Uploading... ${uploadProgress}%`;
            }

            uploadStatus = 'Upload successful! Video is now processing.';
            uploadTitle = '';
            uploadFile = null;
            setTimeout(loadModule, 2000);
        } catch (e) {
            uploadStatus = 'Error during upload.';
        } finally {
            uploading = false;
        }
    }

    async function handleDeleteModule() {
        if (!confirm('Are you sure you want to delete this entire module?')) return;
        try {
            const res = await fetch(`${PUBLIC_API_URL}/modules/${moduleId}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            if (res.ok) goto('/');
        } catch (e) {
            alert('Failed to delete module');
        }
    }
</script>

<svelte:head>
    <title>{mod ? mod.title : 'Loading...'} - LearnLMS</title>
</svelte:head>

<div class="container">
    {#if loading}
        <div style="color: var(--muted-steel);">Loading module details...</div>
    {:else if error}
        <div style="color: #ef4444;">{error}</div>
    {:else if mod}
        <header style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
                <a href="/" style="color: var(--muted-steel); font-size: 0.9rem; margin-bottom: 0.5rem; display: inline-block;">← Back to Dashboard</a>
                <h1 style="font-size: 2rem;">{mod.title}</h1>
                <p style="color: var(--muted-steel);">{mod.description}</p>
            </div>
            <button class="btn btn-ghost" style="color: #ef4444; border-color: #fca5a5;" onclick={handleDeleteModule}>
                Delete Module
            </button>
        </header>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
            <!-- Player Section -->
            <div>
                {#if activeVideo}
                    {#if activeVideo.status === 'ready' && activeVideo.hlsUrl}
                        <VideoPlayer src={`${PUBLIC_API_BASE}${activeVideo.hlsUrl}`} title={activeVideo.title} />
                    {:else if activeVideo.status === 'processing'}
                        <div class="card" style="text-align: center; padding: 4rem 2rem; background: var(--canvas-white);">
                            <h3 style="margin-bottom: 1rem;">Video is Processing</h3>
                            <p style="color: var(--muted-steel);">FFmpeg is currently generating the HLS streams. Please check back in a moment.</p>
                            <button class="btn btn-ghost" style="margin-top: 1rem;" onclick={loadModule}>Refresh Status</button>
                        </div>
                    {:else}
                        <div class="card" style="text-align: center; padding: 4rem 2rem; background: #fee2e2; border-color: #fca5a5;">
                            <h3 style="color: #ef4444;">Video Processing Failed</h3>
                            <p>There was an error encoding this video.</p>
                        </div>
                    {/if}
                    <h2 style="margin-top: 1.5rem; font-size: 1.5rem;">{activeVideo.title}</h2>
                    <p class="mono" style="color: var(--muted-steel); margin-top: 0.5rem;">Status: {activeVideo.status}</p>
                {:else}
                    <div class="card" style="text-align: center; padding: 4rem 2rem;">
                        <h3 style="color: var(--muted-steel);">No video selected</h3>
                    </div>
                {/if}
            </div>

            <!-- Sidebar: Playlist & Upload -->
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <!-- Playlist -->
                <div class="card">
                    <h3 style="margin-bottom: 1rem; font-size: 1.1rem;">Course Playlist</h3>
                    {#if videos.length === 0}
                        <p style="color: var(--muted-steel); font-size: 0.9rem;">No videos uploaded yet.</p>
                    {:else}
                        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                            {#each videos as video}
                                <!-- svelte-ignore a11y_click_events_have_key_events -->
                                <!-- svelte-ignore a11y_no_static_element_interactions -->
                                <div 
                                    class="playlist-item" 
                                    class:active={activeVideo && activeVideo.id === video.id}
                                    onclick={() => activeVideo = video}
                                >
                                    <div style="font-weight: 500;">{video.title}</div>
                                    <div style="font-size: 0.8rem; color: var(--muted-steel);">{video.status}</div>
                                </div>
                            {/each}
                        </div>
                    {/if}
                </div>

                <!-- Upload Form -->
                <div class="card" style="background: var(--canvas-white);">
                    <h3 style="margin-bottom: 1rem; font-size: 1.1rem;">Upload Video</h3>
                    <form onsubmit={handleUpload}>
                        <div class="form-group">
                            <label for="vtitle" class="form-label">Video Title</label>
                            <input id="vtitle" type="text" class="form-input" bind:value={uploadTitle} required />
                        </div>
                        <div class="form-group">
                            <label for="vfile" class="form-label">MP4 File</label>
                            <input id="vfile" type="file" accept="video/mp4" class="form-input" 
                                onchange={(e) => uploadFile = (e.target as HTMLInputElement).files?.[0] || null} required />
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%;" disabled={uploading}>
                            {uploading ? 'Uploading...' : 'Upload & Process'}
                        </button>
                        {#if uploading}
                            <div style="margin-top: 1rem; width: 100%; background: #e2e8f0; border-radius: 9999px; overflow: hidden; height: 8px;">
                                <div style="height: 100%; background: var(--cobalt-accent); transition: width 0.3s ease; width: {uploadProgress}%"></div>
                            </div>
                            <p style="text-align: center; font-size: 0.8rem; margin-top: 0.5rem; color: var(--muted-steel);">{uploadProgress}%</p>
                        {/if}
                        {#if uploadStatus && !uploading}
                            <p style="margin-top: 1rem; font-size: 0.85rem; color: var(--cobalt-accent);">{uploadStatus}</p>
                        {/if}
                    </form>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    .playlist-item {
        padding: 0.75rem 1rem;
        border-radius: var(--radius-input);
        cursor: pointer;
        transition: background 0.2s ease;
        border: 1px solid transparent;
    }
    .playlist-item:hover {
        background: var(--canvas-white);
    }
    .playlist-item.active {
        background: var(--pure-surface);
        border-color: var(--cobalt-accent);
        box-shadow: 0 0 0 1px var(--cobalt-accent);
    }
</style>
