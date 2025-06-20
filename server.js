const express = require('express');
const path = require('path');
const os = require('os');
const app = express();
const port = 3000;

// Servir arquivos estáticos da pasta atual
app.use(express.static(__dirname));

// Rota principal que envia o index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Função para obter todos os endereços IP disponíveis
function getIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Pular endereços não IPv4 e endereços internos
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({
          name: name,
          address: iface.address
        });
      }
    }
  }
  
  return addresses;
}

// Iniciar o servidor
app.listen(port, '0.0.0.0', () => {
  console.log(`\n===== SERVIDOR INICIADO COM SUCESSO =====`);
  console.log(`🚀 Servidor rodando em http://localhost:${port}`);
  
  const ipAddresses = getIpAddresses();
  
  if (ipAddresses.length > 0) {
    console.log(`\n🌐 Para acessar de outros dispositivos na mesma rede, use um dos seguintes endereços:`);
    ipAddresses.forEach(ip => {
      console.log(`   • http://${ip.address}:${port} (${ip.name})`);
    });
  } else {
    console.log(`\n⚠️ Não foi possível encontrar um endereço IP para acesso externo`);
  }
  
  console.log(`\n⚙️ Se ainda não conseguir acessar, verifique se:`);
  console.log(`   1. Seu firewall está permitindo conexões na porta ${port}`);
  console.log(`   2. Seu celular está conectado à mesma rede Wi-Fi`);
  console.log(`\n✨ Pressione Ctrl+C para parar o servidor`);
});