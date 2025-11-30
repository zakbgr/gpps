<template>
  <div class="default-layout">
    <header>
      <h1>Medical Internship Platform</h1>
    </header>
    <main>
      <slot />
    </main>
    <footer>
      <p>&copy; 2024 Medical Internship Platform</p>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'DefaultLayout'
}
</script>

<style scoped>
.default-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
  padding: 20px;
}
</style>
