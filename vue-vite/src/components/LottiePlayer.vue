<template>
  <div ref="el" class="lottie-player"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import lottie from 'lottie-web'

const props = defineProps({
  animation: { type: Object, required: true },
  loop: { type: Boolean, default: true },
  autoplay: { type: Boolean, default: true }
})

const el = ref(null)
let instance = null

onMounted(() => {
  instance = lottie.loadAnimation({
    container: el.value,
    renderer: 'svg',
    loop: props.loop,
    autoplay: props.autoplay,
    animationData: props.animation
  })
})

onBeforeUnmount(() => {
  // lottie 会持续跑 requestAnimationFrame，卸载时必须 destroy，否则宿主切路由会累积
  instance?.destroy()
  instance = null
})
</script>

<style lang="less" scoped>
.lottie-player {
  width: 120px;
  height: 120px;
  margin: 0 auto;
}
</style>
