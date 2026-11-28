import axios from "axios";

// 本番ビルドはフロントとAPIを同一オリジンで配信するため相対パスを使う。
// 開発時（npm start）は別ポートのローカルAPIサーバーを使う。
const server_url =
  process.env.NODE_ENV === "production"
    ? "/api/v1/"
    : "http://localhost:5000/api/v1/";

const getToken = () => localStorage.getItem("token");

const axiosClient = axios.create({
  baseURL: server_url,
});

//APIをたたく前に前処理を行う
axiosClient.interceptors.request.use(async (config) => {
  return {
    ...config,
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${getToken()}`, //リクエストヘッダにJWTをつけてサーバーに渡す
    },
  };
});

axiosClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (err) => {
    throw err.response;
  }
);

export default axiosClient;
