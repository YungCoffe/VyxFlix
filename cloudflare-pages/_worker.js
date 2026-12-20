export default {
  async fetch(request, env) {
    return env.VYXFLIX.fetch(request);
  }
};
