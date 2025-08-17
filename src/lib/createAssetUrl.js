import { BASE_API_URL } from "./AppConfig";

const createAssetUrl = (path) => { return `${BASE_API_URL}/admin/serve-image?key=${encodeURIComponent(path)}` }

export default createAssetUrl;