const WebSocket = require('ws');
const https = require('https');

// Configuration
const SIGNALING_SERVER = 'wss://whitelspace.onrender.com';
const API_BASE = 'https://whitelspace.onrender.com';

// Node state
let nodeActive = false;
let walletAddress = null;
let peerConnections = new Map();
let stats = {
  startTime: null,
  totalRelays: 0,
  dataTransferred: 0,
  uptime: 0
};
let signalSocket = null;
let statusInterval = null;

// Send status updates to main process
function sendStatus() {
  if (process.send) {
    process.send({
      type: 'status-update',
      data: {
        active: nodeActive,
        uptime: nodeActive && stats.startTime ? Math.floor((Date.now() - stats.startTime) / 1000) : 0,
        relays: stats.totalRelays,
        peers: peerConnections.size,
        dataTransferred: stats.dataTransferred
      }
    });
  }
}

// Connect to signaling server
function connectToSignalingServer() {
  return new Promise((resolve, reject) => {
    console.log('📡 Connecting to signaling server...');
    
    signalSocket = new WebSocket(SIGNALING_SERVER);
    
    signalSocket.on('open', () => {
      console.log('✅ Connected to signaling server');
      resolve();
    });
    
    signalSocket.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        handleSignalMessage(message);
      } catch (err) {
        console.error('Error parsing message:', err);
      }
    });
    
    signalSocket.on('error', (err) => {
      console.error('❌ WebSocket error:', err);
      reject(err);
    });
    
    signalSocket.on('close', () => {
      console.log('🔌 Disconnected from signaling server');
      if (nodeActive) {
        // Reconnect after 5 seconds
        setTimeout(() => {
          connectToSignalingServer();
        }, 5000);
      }
    });
  });
}

// Handle signaling messages
function handleSignalMessage(message) {
  console.log('📨 Received signal:', message.type);
  
  switch (message.type) {
    case 'node-registered':
      console.log('✅ Node registered successfully');
      if (process.send) {
        process.send({ type: 'node-started' });
      }
      break;
      
    case 'node-list':
      console.log(`📊 Network has ${message.nodes?.length || 0} active nodes`);
      break;
      
    case 'relay-request':
      handleRelayRequest(message.data);
      break;
      
    case 'webrtc-offer':
      handleWebRTCOffer(message);
      break;
      
    case 'webrtc-answer':
      handleWebRTCAnswer(message);
      break;
      
    case 'ice-candidate':
      handleICECandidate(message);
      break;
  }
}

// Register node with server
async function registerNode() {
  const location = await getNodeLocation();
  
  const registrationData = {
    type: 'register',
    walletAddress: walletAddress,
    location: location,
    capabilities: ['relay', 'bridge'],
    version: '1.0.0-desktop'
  };
  
  signalSocket.send(JSON.stringify(registrationData));
  console.log('📝 Registration sent to server');
}

// Get node location (IP-based geolocation)
async function getNodeLocation() {
  return new Promise((resolve) => {
    https.get('https://ipapi.co/json/', (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({
            city: json.city || 'Unknown',
            country: json.country_name || 'Unknown',
            region: json.region || 'Unknown',
            lat: json.latitude || 0,
            lon: json.longitude || 0
          });
        } catch (err) {
          resolve({
            city: 'Unknown',
            country: 'Unknown',
            region: 'Unknown',
            lat: 0,
            lon: 0
          });
        }
      });
    }).on('error', () => {
      resolve({
        city: 'Unknown',
        country: 'Unknown',
        region: 'Unknown',
        lat: 0,
        lon: 0
      });
    });
  });
}

// Handle relay requests
function handleRelayRequest(request) {
  console.log('🔄 Handling relay request:', request.id);
  
  stats.totalRelays++;
  
  // Simulate relay processing
  setTimeout(() => {
    const success = Math.random() > 0.1; // 90% success rate
    
    if (success) {
      console.log('✅ Relay completed successfully');
      stats.dataTransferred += 1024; // Simulate data transfer
    } else {
      console.log('⚠️ Relay failed');
    }
    
    sendStatus();
  }, Math.random() * 2000 + 500);
}

// WebRTC handlers (Simplified for initial version)
function handleWebRTCOffer(message) {
  console.log('📞 Received WebRTC offer from:', message.from);
  console.log('💡 WebRTC peer connections will be implemented in next update');
  
  // For now, just acknowledge and track as a connection
  peerConnections.set(message.from, { connected: true, timestamp: Date.now() });
  sendStatus();
}

function handleWebRTCAnswer(message) {
  console.log('📞 Received WebRTC answer from:', message.from);
  peerConnections.set(message.from, { connected: true, timestamp: Date.now() });
  sendStatus();
}

function handleICECandidate(message) {
  console.log('🧊 Received ICE candidate from:', message.from);
  // Simplified: just track the connection attempt
}

// Start the node
async function startNode(wallet) {
  if (nodeActive) {
    console.log('⚠️ Node already active');
    return;
  }
  
  console.log('🚀 Starting Ghost Whistle Node...');
  console.log('👛 Wallet:', wallet);
  
  walletAddress = wallet;
  nodeActive = true;
  stats.startTime = Date.now();
  stats.totalRelays = 0;
  stats.dataTransferred = 0;
  
  try {
    await connectToSignalingServer();
    await registerNode();
    
    // Start sending status updates every 5 seconds
    statusInterval = setInterval(sendStatus, 5000);
    
    console.log('✅ Node started successfully');
    sendStatus();
    
  } catch (err) {
    console.error('❌ Failed to start node:', err);
    nodeActive = false;
    stats.startTime = null;
    
    if (process.send) {
      process.send({
        type: 'error',
        error: err.message
      });
    }
  }
}

// Stop the node
function stopNode() {
  if (!nodeActive) {
    console.log('⚠️ Node not active');
    return;
  }
  
  console.log('🛑 Stopping node...');
  
  nodeActive = false;
  
  // Close all peer connections
  for (const [peerId, peer] of peerConnections.entries()) {
    peer.destroy();
  }
  peerConnections.clear();
  
  // Close signaling connection
  if (signalSocket) {
    signalSocket.send(JSON.stringify({ type: 'unregister' }));
    signalSocket.close();
    signalSocket = null;
  }
  
  // Stop status updates
  if (statusInterval) {
    clearInterval(statusInterval);
    statusInterval = null;
  }
  
  console.log('✅ Node stopped');
  
  if (process.send) {
    process.send({ type: 'node-stopped' });
  }
  
  sendStatus();
}

// Handle messages from main process
process.on('message', (msg) => {
  console.log('📨 Received from main:', msg.type);
  
  switch (msg.type) {
    case 'start-node':
      if (msg.wallet) {
        startNode(msg.wallet);
      } else {
        console.error('❌ No wallet address provided');
      }
      break;
      
    case 'stop-node':
      stopNode();
      break;
      
    case 'toggle-node':
      if (nodeActive) {
        stopNode();
      } else if (msg.wallet) {
        startNode(msg.wallet);
      }
      break;
      
    case 'get-status':
      sendStatus();
      break;
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  stopNode();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully...');
  stopNode();
  process.exit(0);
});

console.log('👻 Ghost Whistle Node Server initialized');
console.log('Waiting for commands from main process...');

