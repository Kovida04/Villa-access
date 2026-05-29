import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getVilla } from "../services/api";

function VillaInfo() {
  const { type } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (type) {
      getVilla(type).then((res) => setData(res.data)).catch(console.error);
    }
  }, [type]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Villa Information: {type}</h2>
      {data ? (
        <pre>{JSON.stringify(data, null, 2)}</pre>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

export default VillaInfo;
