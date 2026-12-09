package com.clinic.queue.service;

import com.clinic.queue.dto.response.DoctorResponse;
import com.clinic.queue.enums.Role;
import com.clinic.queue.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<DoctorResponse> getDoctors() {

        return userRepository
                .findByRoleOrderByNameAsc(Role.DOCTOR)
                .stream()
                .map(user -> new DoctorResponse(
                        user.getId(),
                        user.getName()
                ))
                .toList();
    }
}