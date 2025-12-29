const API_KEY = import.meta.env.VITE_API_KEY;
// const API_BASE = import.meta.env.VITE_API_BASE == '/api' ? '/api' : "https://arma2.com.mx/SIA/API";
const API_BASE = "https://arma2.com.mx/SIA/API";

console.log("API_KEY:", API_KEY);
console.log("API_BASE:", API_BASE);

// export async function searchUser(query) {
//   const res = await fetch(`${API_BASE}/auth`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       api_key: API_KEY,      // 👈 API KEY en el BODY
//       action: "searchUser",
//       query
//     })
//   });

//   const text = await res.text();
//   let json;

//   try {
//     json = JSON.parse(text);
//   } catch {
//     throw new Error(`Respuesta no JSON (HTTP ${res.status})`);
//   }

//   if (!res.ok || json.status === "error") {
//     throw new Error(json.message || "Error en API");
//   }

//   return json;
// }


export async function searchUser(query) {
  const res = await fetch(`${API_BASE}/auth`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY
    },
    body: JSON.stringify({ action: "searchUser", query })
  });

  const data = await res.json();
  if (!res.ok || data?.status === "error") throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

export async function biometricoLogin(id, biometrico_token) {
  const res = await fetch(`${API_BASE}/auth`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY
    },
    body: JSON.stringify({
      action: "biometrico_login",
      id: Number(id),              // tu API te lo manda como string, lo convierto a número
      biometrico_token: !!biometrico_token
    })
  });

  const data = await res.json();
  if (!res.ok || data?.status === "error") throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

export async function getEmpleadoBiometrico(query) {
  const res = await fetch(`${API_BASE}/employees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
      "Authorization": `Bearer ${localStorage.getItem("token")}`

    },
    body: JSON.stringify({ action: "getEmpleadoBiometrico", query })
  });

  const data = await res.json();
  if (!res.ok || data?.status === "error") throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

export async function getEmpleadoBiometricoSalida(query) {
  const res = await fetch(`${API_BASE}/employees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
      "Authorization": `Bearer ${localStorage.getItem("token")}`

    },
    body: JSON.stringify({ action: "getEmpleadoBiometrico", query, salida: true })
  });

  const data = await res.json();
  if (!res.ok || data?.status === "error") throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}


// Helpers
export async function obtenerIP() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    return data.ip || "No disponible";
  } catch (e) {
    return "No disponible";
  }
}

function getGeo(options = { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }) {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      return reject(new Error("Geolocalización no disponible en este dispositivo"));
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      (err) => {
        // 🔥 esto te dice EXACTO por qué falló
        const msg =
          err.code === 1 ? "Permiso de ubicación denegado" :
          err.code === 2 ? "Ubicación no disponible" :
          err.code === 3 ? "Tiempo de espera agotado" :
          `Error de ubicación (code ${err.code})`;

        reject(new Error(msg));
      },
      options
    );
  });
}

// ✅ Tu POST de registro de entrada (registroEmpleadoBiometrico)
export async function registroEmpleadoBiometricoEntrada( id_empleado ) {
 
  const ip = await obtenerIP();

  let lat = null, lon = null;

  try {
    const coords = await getGeo();
    lat = coords.latitude;
    lon = coords.longitude;
  } catch (e) {
    console.warn("Geo falló:", e.message);
    // puedes decidir si aquí quieres FALLAR o seguir con null
    // throw e; // si quieres obligar ubicación
  }

  const data = {
    action: "registroEmpleadoBiometrico",
    ip,
    id_empleado: Number(id_empleado),
    lat,
    lon,
    id_capturista: localStorage.getItem("user_id") || null,
  };

  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}/employees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
      // "Authorization": `Bearer ${localStorage.getItem("token")}`

      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok || result?.status === "error") {
    throw new Error(result?.message || result?.mensaje || `HTTP ${res.status}`);
  }

  return result; // aquí viene {mensaje: "..."} o lo que regrese tu API
}


export async function registroEmpleadoBiometricoSalida( id_empleado ) {
    const ip = await obtenerIP();

  let lat = null, lon = null;

  try {
    const coords = await getGeo();
    lat = coords.latitude;
    lon = coords.longitude;
  } catch (e) {
    console.warn("Geo falló:", e.message);
    // puedes decidir si aquí quieres FALLAR o seguir con null
    // throw e; // si quieres obligar ubicación
  }

  const data = {
    action: "registroEmpleadoBiometrico",
    ip,
    id_empleado: Number(id_empleado),
    lat,
    lon,
    id_capturista: localStorage.getItem("user_id") || null,
  };
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}/employees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
      // "Authorization": `Bearer ${localStorage.getItem("token")}`

      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok || result?.status === "error") {
    throw new Error(result?.message || result?.mensaje || `HTTP ${res.status}`);
  }

  return result; // aquí viene {mensaje: "..."} o lo que regrese tu API
}




