import { onRequestPost as __api_cloud_base_js_onRequestPost } from "C:\\Web\\teknisi-meteo\\functions\\api\\cloud-base.js"
import { onRequestPost as __api_suhu_tekanan_js_onRequestPost } from "C:\\Web\\teknisi-meteo\\functions\\api\\suhu-tekanan.js"
import { onRequestPost as __api_synop_js_onRequestPost } from "C:\\Web\\teknisi-meteo\\functions\\api\\synop.js"

export const routes = [
    {
      routePath: "/api/cloud-base",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_cloud_base_js_onRequestPost],
    },
  {
      routePath: "/api/suhu-tekanan",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_suhu_tekanan_js_onRequestPost],
    },
  {
      routePath: "/api/synop",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_synop_js_onRequestPost],
    },
  ]