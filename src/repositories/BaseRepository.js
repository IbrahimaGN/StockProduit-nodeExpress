const { prisma } = require('../config/database');

class BaseRepository {
  constructor(model) {
    this.model = model;
    this.prisma = prisma;
  }

  // ✅ Méthode create doit exister
  async create(data) {
    return await this.prisma[this.model].create({ data });
  }

  async findAll(include = {}) {
    return await this.prisma[this.model].findMany({ include });
  }

  async findById(id, include = {}) {
    return await this.prisma[this.model].findUnique({
      where: { id: parseInt(id) },
      include
    });
  }

  async update(id, data) {
    return await this.prisma[this.model].update({
      where: { id: parseInt(id) },
      data
    });
  }

  async delete(id) {
    return await this.prisma[this.model].delete({
      where: { id: parseInt(id) }
    });
  }

  async findOne(where, include = {}) {
    return await this.prisma[this.model].findFirst({
      where,
      include
    });
  }

  async findMany(where, include = {}, orderBy = {}) {
    return await this.prisma[this.model].findMany({
      where,
      include,
      orderBy
    });
  }

  async count(where = {}) {
    return await this.prisma[this.model].count({ where });
  }
}

module.exports = BaseRepository;