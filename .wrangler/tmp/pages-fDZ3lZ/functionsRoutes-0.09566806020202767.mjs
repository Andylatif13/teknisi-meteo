import { onRequestPost as __api_cloud_base_js_onRequestPost } from "C:\\Web\\teknisi-meteo\\functions\\api\\cloud-base.js"

export const routes = [
    {
      routePath: "/api/cloud-base",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_cloud_base_js_onRequestPost],
    },
  ]