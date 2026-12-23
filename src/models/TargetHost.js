/**
 * Encapsulated TargetHost model representing a network machine on a virtual subnet.
 * Manages host discovery, port discovery, and service exposure state.
 */
export class TargetHost {
  constructor({ id, name, ip, mac, exposedPort, serviceName, isDiscovered = false, isCompromised = false }) {
    this.id = id;
    this.name = name;
    this.ip = ip;
    this.mac = mac;
    this.isDiscovered = isDiscovered;
    this.isCompromised = isCompromised;

    this.services = [];
    if (exposedPort) {
      this.services.push({
        port: parseInt(exposedPort, 10),
        serviceName: serviceName || 'Unknown Service',
        isDiscovered: false,
      });
    }
  }

  discoverHost() {
    this.isDiscovered = true;
  }

  discoverPort(port) {
    this.isDiscovered = true;
    const targetPortNum = parseInt(port, 10);
    const service = this.services.find((s) => s.port === targetPortNum);
    if (service) {
      service.isDiscovered = true;
    }
  }

  discoverAllPorts() {
    this.isDiscovered = true;
    for (const service of this.services) {
      service.isDiscovered = true;
    }
  }

  getDiscoveredPorts() {
    return this.services.filter((s) => s.isDiscovered);
  }

  hasDiscoveredPorts() {
    return this.services.some((s) => s.isDiscovered);
  }
}
