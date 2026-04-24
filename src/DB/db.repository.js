export class DBRepository {
  nModel;
  constructor(model) {
    this.nModel = model;
  }

  async create(model) {
    return await this.nModel.create(model);
  }

  async update(filter, update, options = {}) {
    return await this.nModel.findOneAndUpdate(filter, update, options);
  }

  async getOne(filter, projection = {}, options = {}) {
    return await this.nModel.findOne(filter, projection, options);
  }

  async getAll(filter, projection = {}, options = {}) {
    return await this.nModel.find(filter, projection, options);
  }
  async delete(filter, options = {}) {
    return await this.nModel.findOneAndDelete(filter, options);
  }
  
  async deleteMany(filter, options = {}) {
    return await this.nModel.deleteMany(filter, options);
  }
}
