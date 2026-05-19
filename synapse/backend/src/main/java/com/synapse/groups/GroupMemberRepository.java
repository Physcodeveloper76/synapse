package com.synapse.groups;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GroupMemberRepository extends JpaRepository<GroupMemberEntity, UUID> {

    List<GroupMemberEntity> findByGroup_Id(UUID groupId);

    Optional<GroupMemberEntity> findByGroup_IdAndUser_Id(UUID groupId, UUID userId);

    boolean existsByGroup_IdAndUser_Id(UUID groupId, UUID userId);

    @Query("SELECT gm.role FROM GroupMemberEntity gm WHERE gm.group.id = :groupId AND gm.user.id = :userId")
    Optional<String> findRoleByGroupIdAndUserId(@Param("groupId") UUID groupId, @Param("userId") UUID userId);

    @Query("SELECT gm.group.id FROM GroupMemberEntity gm WHERE gm.user.id = :userId")
    List<UUID> findGroupIdsByUserId(@Param("userId") UUID userId);
}
