const express = require('express');

class BaseRoutes {
  constructor(controller, customRoutes = null) {
    this.router = express.Router();
    this.controller = controller;
    this.setupDefaultRoutes();
    if (customRoutes) {
      customRoutes(this.router, controller);
    }
  }

  setupDefaultRoutes() {
    this.router.post('/', (req, res, next) => this.controller.create(req, res, next));
    this.router.get('/', (req, res, next) => this.controller.getAll(req, res, next));
    this.router.get('/:id', (req, res, next) => this.controller.getById(req, res, next));
    this.router.put('/:id', (req, res, next) => this.controller.update(req, res, next));
    this.router.delete('/:id', (req, res, next) => this.controller.delete(req, res, next));
  }

  getRouter() {
    return this.router;
  }
}

module.exports = BaseRoutes;