<template>
  <div class="supervisor-layout">
    <header class="supervisor-header">
      <h2>Supervisor Portal</h2>
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>

<script>
export default {
  name: 'SupervisorLayout'
}
</script>

<style scoped>
.supervisor-layout {
  min-height: 100vh;
}

.supervisor-header {
  background: #f39c12;
  color: white;
  padding: 15px 20px;
}

main {
  padding: 20px;
}
</style>
