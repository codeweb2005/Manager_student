import React, { useState } from 'react';
import { Modal, Form, Button, Row, Col, Alert } from 'react-bootstrap';

interface StudentFormProps {
  show: boolean;
  onHide: () => void;
  onSave: (data: any) => void;
  student?: any;
  classes: any[];
}

const StudentForm: React.FC<StudentFormProps> = ({ show, onHide, onSave, student, classes }) => {
  const [formData, setFormData] = useState({
    student_code: student?.student_code || '',
    full_name: student?.full_name || '',
    date_of_birth: student?.date_of_birth || '',
    gender: student?.gender || '',
    phone: student?.phone || '',
    address: student?.address || '',
    class_assigned: student?.class_assigned || '',
    enrollment_date: student?.enrollment_date || new Date().toISOString().split('T')[0],
    status: student?.status || 'active'
  });
  
  const [errors, setErrors] = useState<any>({});

  const validateForm = () => {
    const newErrors: any = {};
    
    if (!formData.student_code.trim()) {
      newErrors.student_code = 'Mã sinh viên không được để trống';
    } else if (!/^[A-Z0-9]{8,12}$/.test(formData.student_code)) {
      newErrors.student_code = 'Mã sinh viên phải có 8-12 ký tự, chỉ chứa chữ hoa và số';
    }
    
    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Họ tên không được để trống';
    }
    
    if (formData.phone && !/^[0-9]{10,11}$/.test(formData.phone)) {
      newErrors.phone = 'Số điện thoại phải có 10-11 chữ số';
    }
    
    if (formData.date_of_birth) {
      const birthDate = new Date(formData.date_of_birth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 16 || age > 50) {
        newErrors.date_of_birth = 'Tuổi phải từ 16-50';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Clean data before sending
      const cleanData: any = { ...formData };
      
      // Convert empty strings to null for optional fields
      Object.keys(cleanData).forEach(key => {
        if (cleanData[key] === '') {
          cleanData[key] = null;
        }
      });
      
      // Convert class_assigned to integer if not null
      if (cleanData.class_assigned) {
        cleanData.class_assigned = parseInt(cleanData.class_assigned);
      }
      
      onSave(cleanData);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev: any) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {student ? 'Chỉnh sửa sinh viên' : 'Thêm sinh viên mới'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Mã sinh viên <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  value={formData.student_code}
                  onChange={(e) => handleChange('student_code', e.target.value.toUpperCase())}
                  isInvalid={!!errors.student_code}
                  placeholder="VD: 3120410001"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.student_code}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Họ và tên <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  isInvalid={!!errors.full_name}
                  placeholder="Nhập họ và tên đầy đủ"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.full_name}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Ngày sinh</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => handleChange('date_of_birth', e.target.value)}
                  isInvalid={!!errors.date_of_birth}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.date_of_birth}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Giới tính</Form.Label>
                <Form.Select
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                >
                  <option value="">Chọn giới tính</option>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Số điện thoại</Form.Label>
                <Form.Control
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  isInvalid={!!errors.phone}
                  placeholder="0123456789"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.phone}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Lớp</Form.Label>
                <Form.Select
                  value={formData.class_assigned}
                  onChange={(e) => handleChange('class_assigned', e.target.value)}
                >
                  <option value="">Chọn lớp</option>
                  {classes.map((cls: any) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.code} - {cls.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Ngày nhập học</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.enrollment_date}
                  onChange={(e) => handleChange('enrollment_date', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Trạng thái</Form.Label>
                <Form.Select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <option value="active">Đang học</option>
                  <option value="suspended">Tạm ngừng</option>
                  <option value="graduated">Đã tốt nghiệp</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Địa chỉ</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="Nhập địa chỉ thường trú"
            />
          </Form.Group>

          <div className="text-end">
            <Button variant="secondary" className="me-2" onClick={onHide}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              {student ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default StudentForm;