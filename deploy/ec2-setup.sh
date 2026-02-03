#!/bin/bash

# CineTunes AWS EC2 Deployment Script
# Run this on a fresh Ubuntu EC2 instance

set -e

echo "🚀 Starting CineTunes deployment..."

# Update system
echo "📦 Updating system packages..."
sudo apt-get update
sudo apt-get upgrade -y

# Install Docker
echo "🐳 Installing Docker..."
sudo apt-get install -y apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo apt-key add -
sudo add-apt-repository "deb [arch=amd64] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable"
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io

# Install Docker Compose
echo "🐳 Installing Docker Compose..."
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add current user to docker group
sudo usermod -aG docker $USER

# Create app directory
echo "📁 Setting up application directory..."
sudo mkdir -p /opt/cinetunes
sudo chown $USER:$USER /opt/cinetunes

# Clone or copy your application
echo "📥 Application directory ready at /opt/cinetunes"
echo "   Copy your application files here"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy your application to /opt/cinetunes/"
echo "2. cd /opt/cinetunes"
echo "3. docker-compose up -d --build"
echo ""
echo "Your app will be available at http://<your-ec2-public-ip>"
