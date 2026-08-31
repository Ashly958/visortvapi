const app = require('./app');

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`========================================================`);
  console.log(`   Visor TV API Server running at http://localhost:${PORT}`);
  console.log(`========================================================`);
  console.log(`  - Health Check:  http://localhost:${PORT}/`);
  console.log(`  - Sedes API:     http://localhost:${PORT}/api/sedes.php`);
  console.log(`  - Media API:     http://localhost:${PORT}/api/media.php?sede_id=1`);
  console.log(`========================================================`);
});
