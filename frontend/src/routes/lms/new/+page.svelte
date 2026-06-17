<script lang="ts">
    import { goto } from '$app/navigation';
    import { PUBLIC_API_URL, PUBLIC_API_BASE } from '$env/static/public';
    
    let title = $state('');
    let description = $state('');
    let loading = $state(false);
    let error = $state('');

    async function handleCreate() {
        loading = true;
        error = '';
        try {
            const res = await fetch(`${PUBLIC_API_URL}/modules`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description }),
                credentials: 'include'
            });
            const data = await res.json();
            
            if (res.ok) {
                goto('/');
            } else {
                error = data.error || 'Failed to create module';
            }
        } catch (e) {
            error = 'Network error occurred';
        } finally {
            loading = false;
        }
    }
</script>

<svelte:head>
    <title>Create Module - LearnLMS</title>
</svelte:head>

<div class="container" style="max-width: 600px; margin-top: 4rem;">
    <div class="card">
        <h1 style="font-size: 1.75rem; margin-bottom: 0.5rem;">Create New Module</h1>
        <p style="color: var(--muted-steel); margin-bottom: 2rem;">Setup a new course module and start uploading videos.</p>
        
        {#if error}
            <div style="color: #ef4444; margin-bottom: 1rem; font-size: 0.9rem;">{error}</div>
        {/if}

        <form onsubmit={handleCreate}>
            <div class="form-group">
                <label for="title" class="form-label">Module Title</label>
                <input id="title" type="text" class="form-input" bind:value={title} required placeholder="e.g. Introduction to Svelte" />
            </div>
            
            <div class="form-group">
                <label for="description" class="form-label">Description</label>
                <textarea id="description" class="form-input" bind:value={description} required rows="4" placeholder="What will students learn?"></textarea>
            </div>
            
            <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                <button type="submit" class="btn btn-primary" style="flex: 1;" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Module'}
                </button>
                <a href="/" class="btn btn-ghost" style="flex: 1;">Cancel</a>
            </div>
        </form>
    </div>
</div>
