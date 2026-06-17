<script lang="ts">
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { PUBLIC_API_URL, PUBLIC_API_BASE } from '$env/static/public';

    let modules: any[] = $state([]);
    let loading = $state(true);
    let error = $state('');

    onMount(async () => {
        try {
            const res = await fetch(`${PUBLIC_API_URL}/modules`, { credentials: 'include' });
            if (res.status === 401) {
                goto('/login');
                return;
            }
            const data = await res.json();
            modules = data.modules || [];
        } catch (e) {
            error = 'Failed to load modules';
        } finally {
            loading = false;
        }
    });
</script>

<svelte:head>
    <title>Dashboard - LearnLMS</title>
</svelte:head>

<div class="container">
    <header style="margin-bottom: 3rem;">
        <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Your Learning Path</h1>
        <p style="color: var(--muted-steel); font-size: 1.1rem;">
            Explore your modules or add new content to your curriculum.
        </p>
    </header>

    {#if loading}
        <div style="color: var(--muted-steel);">Loading modules...</div>
    {:else if error}
        <div style="color: #ef4444;">{error}</div>
    {:else if modules.length === 0}
        <div class="card" style="text-align: center; padding: 4rem 2rem;">
            <h3 style="margin-bottom: 1rem;">No modules found</h3>
            <p style="color: var(--muted-steel); margin-bottom: 2rem;">Get started by creating your first learning module.</p>
            <a href="/lms/new" class="btn btn-primary">Create Module</a>
        </div>
    {:else}
        <div class="course-grid">
            {#each modules as mod}
                <a href={`/lms/${mod.id}`} class="course-card">
                    <div class="course-thumb">
                        {mod.title.substring(0, 2).toUpperCase()}
                    </div>
                    <div class="course-content">
                        <h3 class="course-title">{mod.title}</h3>
                        <p class="course-desc">{mod.description}</p>
                        <div class="course-meta">
                            <span>Created {new Date(mod.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </a>
            {/each}
        </div>
    {/if}
</div>
