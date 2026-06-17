<script lang="ts">
    import { goto } from '$app/navigation';
    import { PUBLIC_API_URL, PUBLIC_API_BASE } from '$env/static/public';
    
    let email = $state('');
    let password = $state('');
    let error = $state('');
    let loading = $state(false);

    async function handleLogin() {
        loading = true;
        error = '';
        try {
            const res = await fetch(`${PUBLIC_API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
                credentials: 'include'
            });
            const data = await res.json();
            
            if (res.ok) {
                goto('/');
            } else {
                error = data.error || 'Login failed';
            }
        } catch (e) {
            error = 'Network error occurred';
        } finally {
            loading = false;
        }
    }
</script>

<svelte:head>
    <title>Login - LearnLMS</title>
</svelte:head>

<div class="auth-container">
    <div class="auth-card">
        <h1 class="auth-title">Welcome Back</h1>
        <p class="auth-subtitle">Sign in to continue your courses</p>
        
        {#if error}
            <div style="color: #ef4444; margin-bottom: 1rem; font-size: 0.9rem;">{error}</div>
        {/if}

        <form onsubmit={handleLogin}>
            <div class="form-group">
                <label for="email" class="form-label">Email</label>
                <input id="email" type="email" class="form-input" bind:value={email} required />
            </div>
            
            <div class="form-group">
                <label for="password" class="form-label">Password</label>
                <input id="password" type="password" class="form-input" bind:value={password} required />
            </div>
            
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
            </button>
        </form>
        
        <p style="text-align: center; margin-top: 2rem; font-size: 0.9rem; color: var(--muted-steel);">
            Don't have an account? <a href="/register" class="link">Create one</a>
        </p>
    </div>
</div>
